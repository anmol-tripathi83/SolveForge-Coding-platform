const validator =require("validator");      // npm package to validate the data

// It will validate the incoming data on registering the new user

const validate = (data)=>{   // data -> req.body
    // required fields are -
    const mandatoryField = ['firstName',"emailId",'password'];

    // object.key() -> will create an array of keys of data(contain key-value pair) object
    const IsAllowed = mandatoryField.every((k)=> Object.keys(data).includes(k));

    if(!IsAllowed)
        throw new Error("Some Field Missing");

    if(!validator.isEmail(data.emailId))
        throw new Error("Invalid Email");

    if(!validator.isStrongPassword(data.password))
        throw new Error("Week Password");
}

module.exports = validate;