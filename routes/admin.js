const { Router } = require("express");
const adminRouter = Router();
const jwt = require("jsonwebtoken");
const { z } = require("zod");
const bcrypt = require("bcrypt");
const { adminModel, eventsModel, humanityReliefModel, emergencyModel } = require("../db");
const { JWT_ADMIN_PASSWORD } = require("../config");
const { adminMiddleware } = require("../Middlewares/admin");


adminRouter.post("/signup", async (req, res) => {
    const requiredBody = z.object({
        name: z.string().min(3).max(30),
        email: z.string().min(3).max(30).email(),
        password: z.string(),
        age: z.coerce.number(),
        address: z.string()
    })

    const parseData = requiredBody.safeParse(req.body);
    if (!parseData.success) {
        res.json({
            message: "Please follow the manner which is mentioned",
            error: parseData.error
        })
    }

    const { name, email, password, age, address } = req.body;


    try {
        const hashedPassword = await bcrypt.hash(password, 7);
        console.log(hashedPassword);
        const admin = await adminModel.insertOne({
            name, email, password: hashedPassword, age, address
        })
        console.log(admin);
        const token = jwt.sign({
            id: admin._id
        }, JWT_ADMIN_PASSWORD)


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


adminRouter.post("/signin", async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await adminModel.findOne({
            email: email
        })
        console.log(user);
        if (!user) {
            return res.status(403).json({
                message: "Please fill All the section",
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
        }, JWT_ADMIN_PASSWORD)

        return res.status(200).json({
            token: token,
            message: "Signin successful"
        })


    } catch (e) {
        console.error("Signin error:", e);
        return res.status(500).json({
            message: "Internal server error",
        });
    }

})

adminRouter.post("/events", adminMiddleware, async (req, res) => {
    const adminId = req.userId;
    const { name, description, date, location, duration, category } = req.body;
    try{
        const eventDate = new Date(date); 
        const event = await eventsModel.create({
            name,
            description,
            date: eventDate,
            location,
            duration,
            category,
            creatorId: adminId
        })

        await event.save();
        console.log(event);
        return res.status(200).json({
            message: "Event is add by the Admin",
            eventId: event._id
        })
    }catch(e){
        res.status(403).json({
            message: "Internal Server Error" 
        })
    }
    
})

adminRouter.put("/events", adminMiddleware, async (req, res) => {
    const adminId = req.userId;
    const eventName = req.body.eventName;
    const updateName = req.body.updateName;
    const updateDescription = req.body.updateDescription;
    const updateDate = req.body.updateDate;
    const newLocation = req.body.newLocation;

    console.log(eventName);


    try {
        const courseId = await eventsModel.findOne({
            name: eventName
        })
        console.log({
            findCourse: courseId
        });
        const updatedEvent = await eventsModel.updateOne({
            _id: courseId._id,
            creatorId: adminId
        }, {
            name: updateName,
            description: updateDescription,
            date: updateDate,
            location: newLocation,
            creatorId: adminId
        })
        console.log(updatedEvent);
        res.json({
            msg: "Events Updated",

        })

    } catch (e) {
        error = true;
        res.json({
            error: e
        })
    }


})

adminRouter.get("/humanityReliefModel", adminMiddleware, async (req, res) => {
    try {
        const humanityRelief = await humanityReliefModel.find({});
        res.status(200).json({
            all_humanityRelief: humanityRelief
        })
    } catch (e) {
        res.json({
            error: e
        })
    }
})

adminRouter.post("/emergency", adminMiddleware, async (req, res) => {
    const { title, necessity, location, emgContact, date } = req.body;
    try{
        const eventDate = new Date(date);
        const emergency = await emergencyModel.create({
            title,
            necessity,
            location,
            emgContact,
            date: eventDate
        })
        console.log(emergency);

        await emergency.save();
        console.log(emergency);
        
        return res.status(200).json({
            message: "Emegerncy Event Added Succesfully"
        })
        
    }catch(e){
        res.status(403).json({
            message: "Internal Server Error" 
        })
    }


})


module.exports = {
    adminRouter: adminRouter
}