// Include all needed modules
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const jsonfile = require('jsonfile');

// Create an Express application
const app = express();
app.use(cors());  // CORS-enabled for all origins!
app.use(bodyParser.json());
app.use(express.urlencoded({ extended: true}));

// Define the port the server will accept connections on
const port = process.env.PORT || 3000;

// Start the server
app.listen(port, function() {
    console.log(`Server is running on port ${port}`);
});


var fileData = "travelers-db.json";
let travelersData = [];

jsonfile.readFile(fileData, function(err, obj) {
    if(err){
        console.log(err);
    } else{
        console.log(obj),
        travelersData = obj;
    }
});

function writeToFile() {
    jsonfile.writeFile(fileData, travelersData, function(err) {
        console.log(err);
    })
}


// Get all travelers
app.get("/api/travelers", function(req, res) {
    res.status(200).send(travelersData.travelers);

});

// Get a specific traveler
// based om the social security number
app.get("/api/traveler/:socialSecurityNumber", function(req, res) {

    // Find the the traveler in the array that match the socialSecurityNumber
    const traveler = travelersData.travelers.find(traveler => traveler.socialSecurityNumber === req.params.socialSecurityNumber);

    // If the traveler with the socialSecurityNumber is found then return object with the traveler data
    // If no traveler with socialSecurityNumber found then return the error msg
    if(traveler) {
        res.status(200).json(traveler);
    } else {
        res.status(404).json({error: 'No traveler found with social security number ' + req.params.socialSecurityNumber});
    };

});

// Post a new traveler
app.post("/api/traveler", function(req, res){

    // Find traveler in the array that match the socialSecurityNumber
    const ssn = travelersData.travelers.some((data => data.socialSecurityNumber === req.body.socialSecurityNumber));

    // If no traveler with the social Security number  exists, return an array with the new traveler data
    // Else return error msg
    if(!ssn) {
        // Get the data from the inputFields
        var newTraveler = {
            firstName: req.body.firstName,
            surName: req.body.surName,
            socialSecurityNumber: req.body.socialSecurityNumber,
            email: req.body.email,
            phoneNumber: req.body.phoneNumber,
            destination: req.body.destination
        }
        travelersData.travelers.push(newTraveler);
        res.status(201).json(travelersData.travelers.find(data => data.socialSecurityNumber === req.body.socialSecurityNumber));
    }else {
        res.status(409).json({error: 'Traveler with this social security number ' + req.body.socialSecurityNumber +' already exists'});
    }

    // call write to file
    writeToFile();
});


// update a traveler
// based on the socialSecurityNumber
app.put("/api/traveler/:socialSecurityNumber", function(req, res) {

    // Get the socialSecurityNumber for the traveler
    let ssn = req.params.socialSecurityNumber;

    // Get the data from the inputFields
    let firstName = req.body.firstName;
    let surName = req.body.surName;
    let email= req.body.email;
    let phoneNumber= req.body.phoneNumber;
    let destination= req.body.destination;

    // Find traveler in the array that match the socialSecurityNumber
    let traveler = travelersData.travelers.findIndex((data) => data.socialSecurityNumber === ssn);

    // If no traveler with the socialSecurityNumber found then return error msg
    if(!traveler) {
        res.status(404).json({error: "Traveler not found"});
        return;
    }

    // Check if any field is not filled
    if(!travelersData.travelers[traveler].firstName || !travelersData.travelers[traveler].surName || !travelersData.travelers[traveler].socialSecurityNumber || !travelersData.travelers[traveler].email|| !travelersData.travelers[traveler].phoneNumber || !travelersData.travelers[traveler].destination) {
        res.status(404).json({error: "Please check that all the fields firstname, surname, socialSecurityNumber, phonenumber and destination is filled"})
    };


    // If traveler with the socialSecurityNumber found then update the traveler data.
    // Else, return error msg
    if (traveler >= 0) {
        // Update the traveler data
        let updTraveler = travelersData.travelers[traveler];
        updTraveler.firstName = firstName;
        updTraveler.surName = surName;
        updTraveler.email = email;
        updTraveler.phoneNumber = phoneNumber;
        updTraveler.destination = destination;
    
        // call write to file
        writeToFile();
        res.send(updTraveler);
        res.status(200).json(travelersData.travelers.filter(data => data.socialSecurityNumber === req.params.socialSecurityNumber));
    }  else {
        res.status(404).json({"error": "Traveler with social security number " + req.params.socialSecurityNumber + " not found"});
    }
});


// Delete a traveler based on socialSecurityNumber
app.delete("/api/traveler/:socialSecurityNumber", function(req, res) {

    // Get the socialSecurityNumber for the traveler
    var ssn = req.params.socialSecurityNumber;

    // Loop throught the traveler array and if the socialSecurityNumber matches this in the parameter
    // then return an object with the traveler data and delete the traveler.
    for(var i=0; i<travelersData.travelers.length; i++) {
        if(travelersData.travelers[i].socialSecurityNumber == ssn){
            res.status(200).send(travelersData.travelers.splice(i, 1));
            writeToFile();
        };
    };

    res.status(404).send({"error" : "Traveler with social Security Number " + req.params.socialSecurityNumber + " is not found"});

});
