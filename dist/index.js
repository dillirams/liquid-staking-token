import express from 'express';
import { createToken } from './mint-token/custom-token.js';
const app = express();
import cors from 'cors';
app.use(express.json());
app.use(cors());
app.post('/mint', async (req, res) => {
    console.log(req.body[0].accountData[0].account);
    const fromAddress = req.body[0].accountData[0].account;
    console.log(req.body);
    console.log(req.body[0].accountData[1].account);
    const toAddress = req.body[0].accountData[1].account;
    const amount = 0.124;
    const description = req.body[0].description;
    console.log(description);
    const receivedSol = `sol_received`;
    console.log("received sol is");
    console.log(receivedSol);
    if (receivedSol === 'sol_received') {
        console.log(true);
        createToken(toAddress, fromAddress, amount);
    }
});
app.listen(3000, () => {
    console.log("the app is listening to port 3000");
});
//# sourceMappingURL=index.js.map