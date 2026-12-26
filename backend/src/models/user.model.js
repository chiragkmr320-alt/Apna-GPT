import mongoose from "mongoose"

const userSchema = mongoose.Schema({
    email:{
        type:String,
        required:[true, "email is required for creating a user"],
        trim:true,
        lowercase:true,
        match:[/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/ , "invalid email"],
        unique:true
    },
    name:{
        type:String,
        trim:true,
        required:true,
        minLength:[3,"name must have the 3 character"],
        maxlength:[50, "name cannot contain the letter more than 50 character"]
    },
    password:{
        type:String,
        required:function(){
            return !this.googleId
        },
        minLength:[6,"password must contain more than 6 character"],
        select:false
    },
    googleId:{
        type:String,
        unique:true,
        sparse:true
    },
    
isEmailVerified: {
    type: Boolean,
    default: false
},
emailVerificationCode: {
    type: String,
    select: false
},
emailVerificationExpiresAt: {
    type: Date,
    select: false
},
emailOtpAttempts: {
    type: Number,
    default: 0
},
    refreshToken:{
        type:String,
        default:null,
        select:false
    }
},{timestamps:true}
)

const userModel = mongoose.model("User", userSchema)

export default userModel