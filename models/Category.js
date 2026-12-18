const mongoose = require("mongoose");

//Define the Tag Schema
const categorySchema = new mongoose.Schema({
    name:{
        type:String,
        required: true,
    },
    description:{
        type: String
    },
    courses:[
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Courses",
        },
    ],
});

//Export thetags model
module.exports = mongoose.model("Category",categorySchema); 