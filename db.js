const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const ObjectId = Schema.ObjectId;

const Admin = new Schema({
    name: String,
    email: {type: String, unique: true},
    password: String,
    age: Number,
    address: String
})

const Volunters = new Schema({  
    name: String,
    email: {type: String, unique: true},
    password: String,
    age: Number,
    address: String
})

const Register = new Schema({
    eventId: ObjectId,
    volunteerId: ObjectId
})

const Emergency = new Schema({
    title: String,
    necessity: String,
    location: String,
    emgContact: Number,
    date: Date
})

const Donation = new Schema({
    category: String,
    name: String,
    email: String,
    phnNo: String,
    ngoLoc: String
})

const Events = new Schema({
    name: String,
    description: String,
    date: Date,
    location: String,
    duration: String,
    category: String,
    creatorId: ObjectId
})

const HumanityRelief = new Schema({
    type: String,
    requirements: String,
    problems: String,
    userName: String,
    userNo: Number,
    location: String,
    reqPerson: ObjectId
})

const adminModel = mongoose.model("admin", Admin);
const voluntersModel = mongoose.model("volunteers", Volunters);
const emergencyModel = mongoose.model("emergency", Emergency);
const donationModel = mongoose.model("donation", Donation);
const eventsModel = mongoose.model("events", Events);
const humanityReliefModel = mongoose.model("humanityRelief", HumanityRelief);
const registrationModel = mongoose.model("registration", Register);

module.exports = {
    adminModel,
    voluntersModel,
    emergencyModel,
    donationModel,
    eventsModel,
    humanityReliefModel,
    registrationModel
}
