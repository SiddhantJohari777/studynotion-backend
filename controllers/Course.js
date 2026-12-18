const Course = require("../models/Course");
const Tag= require("../models/tags");
const User= require("../models/User");
const {uploadImagetoCloudinary} = require("../utils/imageUploader");

//Create Course handler function
exports.createCourse= async(req,res)=>{
    try{

        //fetch data
        const {courseName, courseDescription, whatyouWillLearn, price, tag} = req.body;

        //get thumbnail
        const thumbnail= req.files.thumbnailImage;

        //validation
        if(!courseName|| !courseDescription || !whatYouWillLearn || !price || !tag ||!thumbnail){
            return res.status(400).json({
                success:false,
                message:'all fields are required',
            });
        }

        //check for instructor 
        const userId = req.user.id;
        const instructorDetails = await User.findById(userId);
        console.log("Instructor Details", instructorDetails);
        //TODO: Verify that userId and instructordetails._id are same or different ?
        if(!instructorDetails){
            return res.status(404).json({
                success:false,
                message:'Instructor Details not found',
            });
        }

        //check given tag is valid or not 
        const tagDetails = await Tag.findById(tag);  
        if(!tagDetails){
            return res.status(400).json({
                success:false,
                message:'Tag Details not found',
            })
        }
        //Upload Image to Cloudinary
        const thumbnailImage = await uploadImagetoCloudinary(thumbnail, process.env.FOLDER_NAME);

        //create an entry for new course
        const newCourse = await Course.create({
            courseName,
            courseDescription,
            instructor: instructorDetails._id,
            whatYouWillLearn: whatYouWillLearn,
            price,
            tag:tagDetails._id,
            thumbnail:thumbnailImage.secure_url,
        })
        //add the new course to the user schema of Instructor
        await User.findByIdAndUpdate(
            {_id: instructorDetails._id},
            {
                $push:{
                    courses: newCourses._id,
                }
            },
            {new:true},
        );
        //updated The Tag schema
        //TODO: HW

        //return response
        return res.status(200).json({
            success:true,
            message:"Course created successfully",
            data:newCourse,
        })
    }
    catch(error){
        console.error(error);
        return res.status(500).json({
            success:false,
            message:'Failed to create Course',
            error: error.message,
        })
    }
};
exports.showAllCourses = async(req,res)=>{
    try {
            const allCourses = await Course.find({},{
                courseName:true,
                price:true,
                thumbnail:true,
                instructor:true,
                ratingAndReviews:true,
                studentsEnrolled:true,
            }).populate("instructor")
            .exec();
            return res.status(200).json({
                success:true,
                message:'Data for all courses fetched successfully',
                data:allCourses,
            })
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success:false,
            message:'Cannot Fetch course data',
            error:error.message,
        })
    }
};
//get Course Details
exports.getCourseDetails = async(req,res)=>{
    try {
        //get id
        const {courseId} = req.body;
        //find course details
        const courseDetails = await Course.find({_id:courseId}).populate(
            {
                path:"instructor",
                populate:{
                    path:"additionalDetails",
                },
            }
        )
        .populate("category")
        .populate("ratingAndreviews")
        .populate({
            path:"courseContent",
            populate:{
                path:"subsection"
            }
        })
        .exec();
        //validation
        if(!courseDetails){
            return res.status(400).json({
                success:false,
                message:`Could not find the course with ${courseId}`,
            });
        }
        //return response 
        return res.status(200).json({
            success:true,
            message:"Course Details fetched Successfully",
            data:courseDetails,
        })
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success:false,
            message:error.message,
        });
    }
}