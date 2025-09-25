const { Router } = require("express");
const volunteerRouter = Router();
const jwt = require("jsonwebtoken");
const { z } = require("zod");
const bcrypt = require("bcrypt");
const { voluntersModel, eventsModel, donationModel, registrationModel, humanityReliefModel, emergencyModel } = require("../db");
const { JWT_USER_PASSWORD } = require("../config");
const { volunteerMiddleware } = require("../Middlewares/volunteer");

volunteerRouter.post("/signup", async (req, res) => {

    const requiredBody = z.object({
        name: z.string().min(3).max(30),
        email: z.string().min(3).max(30).email(),
        password: z.string(),
        age: z.coerce.number(),
        address: z.string()
    })

    const parseData = requiredBody.safeParse(req.body);
    if (!parseData.success) {
        res.status(403).json({
            message: "Please fill All the section",
            error: parseData.error
        })
    }

    const { name, email, password, age, address } = req.body;


    try {
        const hashedPassword = await bcrypt.hash(password, 7);
        console.log(hashedPassword);
        const user = await voluntersModel.insertOne({
            name, email, password: hashedPassword, age, address
        })
        console.log(user);

        const token = jwt.sign({
            id: user._id
        }, JWT_USER_PASSWORD)

        console.log(token);
        

        res.status(200).json({
            message: "You are signed up",
            token: token
        })

    } catch (e) {

        res.status(403).json({
            msg: "error has been occured",
            error: e
        })

    }


})



volunteerRouter.post("/signin", async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await voluntersModel.findOne({
            email: email
        })
        console.log(user);
        if (!user) {
            return res.status(403).json({
                message: "Please create an account before signin",
            });
        }
        const passwordMatch = await bcrypt.compare(password, user.password);
        if (!passwordMatch) {
            return res.status(403).json({
                message: "Incorrect Credentials Signin Failed",
            });
        }
        const token = jwt.sign({
            id: user._id
        }, JWT_USER_PASSWORD);

        return res.status(200).json({
            token: token,
            message: "Signin successful"
        })
    } catch (e) {
        res.status(403).json({
            message: "Incorrect Credentials Signin Failed"
        })

    }

})



volunteerRouter.get("/events", async (req, res) => {
    try {
        const events = await eventsModel.find({});
        console.log(events);
        res.status(200).json({
            events: events
        })
    } catch (e) {
        res.status(404).json({
            message: "Internal Server Down..."
        })
    }

})

volunteerRouter.get("/emergency", async (req, res) => {
    try {
        const emergency = await emergencyModel.find({});
        console.log(emergency);
        res.status(200).json({
            emergency: emergency
        })
    } catch (e) {
        res.status(404).json({
            message: "Internal Server Down..."
        })
    }

})


volunteerRouter.post("/donations", volunteerMiddleware, async (req, res) => {
    const requiredBody = z.object({
        category: z.string().min(3).max(30),
        name: z.string(),
        email: z.string().min(3).max(30).email(),
        phnNo: z.string(),
        ngoLoc: z.string()
    })

    const parseData = requiredBody.safeParse(req.body);
    if (!parseData.success) {
        res.status(403).json({
            message: "Please fill All the section",
            error: parseData.error
        })
    }

    const { category, name, email, phnNo, ngoLoc } = req.body;
    let error = false;

    try {
        await donationModel.insertOne({
            category, name, email, phnNo, ngoLoc
        })
    } catch (e) {
        error = true;
        res.json({
            error: e
        })
    }

    if (!error) {
        res.json({
            message: "Donation is accepted"
        })
    }
})

volunteerRouter.post("/register", volunteerMiddleware, async (req, res) => {
    const volunteerId = req.userId;
    console.log(volunteerId);
    const eventName = req.body.eventName;
    try {

        const event = await eventsModel.findOne({
            name: eventName
        })
        console.log(event);
        await registrationModel.insertOne({
            eventId: event._id,
            volunteerId: volunteerId
        })
        res.status(200).json({
            message: "Event Register Succefully Done"
        })

    } catch (e) {
        error = true
        res.status(404).json({
            message: "Internal Server Error",
            error: e
        })
    }
    
})
volunteerRouter.post("/emergency/register", volunteerMiddleware, async (req, res) => {
    const volunteerId = req.userId;
    console.log(volunteerId);
    const eventName = req.body.eventName;
    try {

        const event = await emergencyModel.findOne({
            title: eventName
        })
        console.log(event);
        await registrationModel.insertOne({
            eventId: event._id,
            volunteerId: volunteerId
        })
        res.status(200).json({
            message: "Event Register Succefully Done"
        })

    } catch (e) {
        error = true
        res.status(404).json({
            message: "Internal Server Error",
            error: e
        })
    }
    
})


volunteerRouter.post("/humanityReliefModel", volunteerMiddleware, async (req, res) => {
    const requiredBody = z.object({
        type: z.string().min(3).max(30),
        requirements: z.string().min(3).max(30),
        problems: z.string(),
        userName: z.string(),
        userNo: z.coerce.number(),
        location: z.string()
    })

    const parseData = requiredBody.safeParse(req.body);
    const user = req.userId
    console.log(user);

    if (!parseData.success) {
        res.json({
            message: "Please follow the manner which is mentioned",
            error: parseData.error
        })
    }
    const { type, requirements, problems, userName, userNo, location } = req.body;
    try {
        const humanityRel = await humanityReliefModel.create({
            type,
            requirements,
            problems,
            userName,
            userNo,
            location,
            reqPerson: user
        })
        console.log(humanityRel);

        res.status(200).json({
            message: "Request has been send to the admin",
            humanityRel: humanityRel.type
        })
    } catch (e) {

    }
})

module.exports = {
    volunteerRouter
}