const mongoose = require('mongoose');

const technicalquestionSchema = new mongoose.Schema({
    question: {
        type: String,
        required: [true, "Question is required"]
    },
    intention: {
        type: String,
        required: [true, "Intention is required"]
    },
    answer: {
        type: String,
        required: [true, "Answer is required"]
    }
}, {
    _id: false
});

const behaviouralquestionSchema = new mongoose.Schema({
    question: {
        type: String,
        required: [true, "Question is required"]
    },
    intention: {
        type: String,
        required: [true, "Intention is required"]
    },
    answer: {
        type: String,
        required: [true, "Answer is required"]
    }
}, {
    _id: false
});

const skillgapSchema = new mongoose.Schema({
    skill: {
        type: String,
        required: [true, "Skill is required"]
    },
    severity: {
        type: String,
        enum: ["low", "medium", "high"],
        required: [true, "Severity is required"]
    }
}, {
    _id: false
});

const preparationplanSchema = new mongoose.Schema({
    day: {
        type: Number,
        required: [true, "Day is required"]
    },
    focus: {
        type: String,
        required: [true, "Focus is required"]
    },
    tasks: [{
        type: String,
        required: [true, "Task is required"]
    }]
}, {
    _id: false
});

const interviewSchema = new mongoose.Schema({
    jobdescrption: {
        type: String,
        required: [true, "Job description is required"]
    },
    resumetext: {
        type: String,
        default: ""
    },
    selfdescrption: {
        type: String,
        default: ""
    },
    matchscore: {
        type: Number,
        min: 0,
        max: 100
    },
    technicalquestion: [technicalquestionSchema],
    behaviouralquestion: [behaviouralquestionSchema],
    skillgap: [skillgapSchema],
    preparationplan: [preparationplanSchema],
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "users",
        required: true
    },
    title: {
        type: String
    },
    tittle: {
        type: String
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

interviewSchema.virtual('matchScore').get(function () {
    return this.matchscore;
});

interviewSchema.pre('save', function () {
    if (!this.title && this.tittle) this.title = this.tittle;
    if (!this.tittle && this.title) this.tittle = this.title;
});

const interviewmodel = mongoose.model('interviewreport', interviewSchema);

module.exports = interviewmodel;
