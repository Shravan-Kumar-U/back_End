require('dotenv').config();

const express = require("express");
const mongoose = require("mongoose");
const { adminRouter } = require("./routes/admin");
const { volunteerRouter } = require('./routes/volunter');

const app = express();
const cors = require("cors");

app.use(express.json());
app.use(cors());

app.use("/admin", adminRouter);
app.use("/volunteer", volunteerRouter);


async function main() {
    await mongoose.connect(process.env.MONGO_DB_URL);
    app.listen(3000);
    console.log(`Conntected to server `);
}

main(); 