const { Router } = require("express");
const donationRouter = Router();
const { z } = require("z");
const { donationModel } = require("../db");

donationRouter.post("/donation", async (req, res) => {
    const requiredBody = z.object({
            category: z.string().min(3).max(30),
            name: z.string().min(3).max(30),
            email: z.string(),
            phnNo: z.coerce.number(),
            ngoLoc: z.string()
    })
    const parseData = requiredBody.safeParse(req.body);
    if(!parseData.success){
        res.json({
            message: "Please follow the manner which is mentioned",
            error: parseData.error
        })
    }
    const { category, name, email, phnNo, ngoLoc } = req.body;
    let error = false;
    try{
        const donation = await donationModel.create({
            category, name, email, phnNo, ngoLoc
        })
        console.log(donation);
    }catch(e){
        error = true;
        res.json({
            error: e
        })
    }
    if(!error){
        res.json({
            msg: "Donation is added"
        })
    }
})

module.exports = {
    donationRouter: donationRouter
}