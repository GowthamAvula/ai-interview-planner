const mongoose = require('mongoose');


/**
 * - job descrption
 * - resume text
 * - self descrption
 * 
 * - techinal questions :[{
 *  questions :" ",
 * 
 * 
 * }]
 *    
 * - behavioural questions
 * - skill gap
 * - study plan
 * -  
 * 
 */


const technicalquestionSchema = new mongoose.Schema({
    question :{
        type:String,
        required : [true, " Question is required"]
    },
    intention :{
        type:String,
        required :[true,"Intention is Required"]
    },
    answer:{
        type:String,
        required:[true,"Answer is Required"]
    }

},{
    _id:false
})

    const behaviouralquestionSchema = new mongoose.Schema({

        question :{
        type:String,
        required : [true, " Question is required"]
    },
    intention :{
        type:String,
        required :[true,"Intention is Required"]
    },
    answer:{
        type:String,
        required:[true,"Answer is Required"]
    }
    },{
        _id:false
    })

    const skillgapSchema = new mongoose.Schema({
        skill:{
            type:String,
            required :[true,"Skill is required"]
        },
        severity:{
            type:String,
            enum:["low","medium","high"],
            required :[true,"Severity is required"]

        },
       
    },{
        _id:false
    })

    const preparationplanSchema = new mongoose.Schema({
        day:{
            type:Number,
            required:[true,"Day is required"]
        },
        focus :{
            type:String,
            required:[true,"Focus is required"]
        },
        tasks:[{
            type:String,
            required:[true,"Task is required"]
        }]
    })




const interviewSchema = new mongoose.Schema({
    jobdescrption :{
        type: String,
        required:[true, "job descrption is required"]
    },
    resumetext:{
        type:String,

    },

    selfdescrption : {
        type: String
    },
    matchscore :{
        type: Number,
        min:0,
        max:100
    },
    technicalquestion : [technicalquestionSchema],
    behaviouralquestion : [behaviouralquestionSchema],
    skillgap : [skillgapSchema],
    preparationplan : [preparationplanSchema],
    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"users",
    },tittle:{
        type:String,
        required:[true,"Tittle is required"]
    }
},{
    timestamps:true
})


const interviewmodel = mongoose.model('interviewreport', interviewSchema);

module.exports = interviewmodel;