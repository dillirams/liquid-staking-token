import { Connection, Keypair, SystemProgram, Transaction, sendAndConfirmTransaction, LAMPORTS_PER_SOL, clusterApiUrl, PublicKey } from "@solana/web3.js";
import { TOKEN_2022_PROGRAM_ID, createInitializeMintInstruction, createInitializeAccountInstruction, createInitializeMetadataPointerInstruction, getMintLen, getAccountLen, TYPE_SIZE, ExtensionType, createInitializeInstruction, LENGTH_SIZE, createMintToInstruction, getAssociatedTokenAddress, createAssociatedTokenAccountInstruction } from "@solana/spl-token";
import { pack } from "@solana/spl-token-metadata";
import bs58 from "bs58";
import dotenv from 'dotenv';
dotenv.config();
const privateKey = process.env.PRIVATE_KEY;
const ownerKeypair = Keypair.fromSecretKey(bs58.decode(privateKey));
export async function createToken(owner, destination, amount) {
    try {
        const ownerPubkey = ownerKeypair.publicKey;
        const destinationPubkey = new PublicKey(destination);
        const connection = new Connection("https://solana-devnet.g.alchemy.com/v2/I6bzuLk18JGZXv9spj7DF");
        let supplyInput = 0;
        if (amount < 1) {
            supplyInput = 10;
        }
        else {
            supplyInput = 50;
        }
        const mintKeypair = Keypair.generate();
        console.log("mint key pair is", mintKeypair.publicKey);
        const metadata = {
            mint: mintKeypair.publicKey,
            name: "Dilliram Coin",
            symbol: "DILLAX",
            uri: "",
            additionalMetadata: [["description", "Only Possible On Solana"]]
        };
        const mintLen = getMintLen([ExtensionType.MetadataPointer]);
        const metadataExtension = TYPE_SIZE + LENGTH_SIZE;
        const metadataLen = pack(metadata).length;
        // Total space needed for the account
        const totalSpace = mintLen + metadataExtension + metadataLen;
        const lamportsForMint = await connection.getMinimumBalanceForRentExemption(totalSpace);
        const createMintAccountIx = SystemProgram.createAccount({
            fromPubkey: ownerPubkey,
            newAccountPubkey: mintKeypair.publicKey,
            space: mintLen, // ✅ Only base mint space here
            lamports: lamportsForMint, // ✅ But fund for full size
            programId: TOKEN_2022_PROGRAM_ID
        });
        const initializeMetadataPointerIx = createInitializeMetadataPointerInstruction(mintKeypair.publicKey, // mint account
        ownerPubkey, // authority
        mintKeypair.publicKey, // metadata address
        TOKEN_2022_PROGRAM_ID);
        const initializeMintIx = createInitializeMintInstruction(mintKeypair.publicKey, // mint
        9, // decimals
        ownerPubkey, // mint authority
        ownerPubkey, // freeze authority
        TOKEN_2022_PROGRAM_ID);
        const initializeMetadataIx = createInitializeInstruction({
            programId: TOKEN_2022_PROGRAM_ID,
            mint: mintKeypair.publicKey,
            metadata: mintKeypair.publicKey,
            mintAuthority: ownerPubkey,
            name: "Dilliram Token",
            symbol: "DILLAX",
            uri: "",
            updateAuthority: ownerPubkey
        });
        const tokenAccount = Keypair.generate();
        const accountLen = getAccountLen([]);
        const lamportsForAccount = await connection.getMinimumBalanceForRentExemption(accountLen);
        const destinationATA = await getAssociatedTokenAddress(mintKeypair.publicKey, destinationPubkey, false, TOKEN_2022_PROGRAM_ID);
        const createATAIx = createAssociatedTokenAccountInstruction(ownerKeypair.publicKey, destinationATA, destinationPubkey, mintKeypair.publicKey, TOKEN_2022_PROGRAM_ID);
        const decimals = 9;
        const mintToIx = createMintToInstruction(mintKeypair.publicKey, // mint
        destinationATA, // destination token account
        ownerPubkey, // mint authority
        BigInt(supplyInput) * BigInt(10 ** decimals), // amount (adjusted for decimals)
        [], TOKEN_2022_PROGRAM_ID);
        // Build transaction
        const transaction = new Transaction().add(createMintAccountIx, initializeMetadataPointerIx, initializeMintIx, initializeMetadataIx, createATAIx, // ✅ was missing     // ✅ was missing
        mintToIx);
        transaction.feePayer = ownerKeypair.publicKey;
        const signature = await sendAndConfirmTransaction(connection, transaction, [
            ownerKeypair,
            mintKeypair
        ]);
        console.log("transaction", signature);
    }
    catch (e) {
        console.log(e);
    }
}
//# sourceMappingURL=custom-token.js.map