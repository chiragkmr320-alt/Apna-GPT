import crypto from "crypto"

export function generateOTP(){
    return crypto.randomInt(100000,1000000).toString()
}

export function hashOTP(otp){
    return crypto.createHash("sha256").update(otp).digest("hex");
}

export const compareOTP = (otp, hashedOTP) =>{
    const inputHash = hashOTP(otp);
    const inputBuffer = Buffer.from(inputHash, "hex");
    const storedBuffer = Buffer.from(hashedOTP, "hex");

    if(inputBuffer.length !== storedBuffer.length){
        return false;
    }
    return crypto.timingSafeEqual(inputBuffer, storedBuffer);
}
