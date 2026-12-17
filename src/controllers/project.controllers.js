import { User } from "../models/user.models.js";
import { Project } from "../models/project.models.js";
import { ProjectMember } from "../models/projectmember.models.js";
import { ApiResponse } from "../utils/api-response.js";
import { ApiError } from "../utils/api-error.js";
import { asynchandler } from "../utils/async-handler.js";
import mongoose, { Aggregate, Mongoose } from "mongoose";
import { emailVerificationMailgenContent, forgotPasswordMailgenContent, sendEmail } from "../utils/mail.js";
import { UserRolesEnum } from "../utils/constants.js";

 const getProject = asynchandler(async(req, res) => {
       const projects = await ProjectMember.aggregate(
    [
        {
            $match: {
               user: new mongoose.Types.ObjectId(req.user._id),
            },
        },
        {
            $lookup: {
                from: "projects",
                localField: "projects",
                foreignField: "_id",
                as: "projects",
                pipeline: [
                    {
                        $lookup: {
                            from: "projectmembers",
                            localField: "_id",
                            foreignField: "projects",
                            as: "projectmembers"
                        },
                    },
                    {
                        $addFields: {
                            members: {
                                $size: "projectmembers",
                            },
                        },
                    },
                ],
            },
        },
        {
            $unwind: "$project"
        },
        {
            $project: {
                project: {
                    _id: 1,
                    name: 1,
                    description: 1,
                    members: 1,
                    createdAt: 1,
                    createdBy: 1
                },
                role: 1,
                _id: 0
            }
        }
    ]);
    return res
      .status(200)
      .json(
        new ApiResponse(
            200,
            projects,
            "Project fetched successfully"
        )
      )
});
 const getProjectById = asynchandler(async(req, res) => {
      const {projectId} = req.params
      const project = await Project.findById(projectId)

      if (!project) {
        throw new ApiError(404,"Project not found");
      }
      return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                project,
                "Project fetched successfully"
            )
        )
 });
 const createProject = asynchandler(async(req, res) => {
      const { name, description } = req.body
      const project = await Project.create({
        name,
        description,
        createdBy: new mongoose.Types.ObjectId(req.user._id)
      }) 
      await ProjectMember.create({
        user: new mongoose.Types.ObjectId(req.user._id),
        //project._id is reference of a project variable
        project: new mongoose.Types.ObjectId(project._id),
        role: UserRolesEnum.ADMIN
      })
      return res
        .status(201)
        .json(
            new ApiResponse(
                201,
                project,
                "Project created successfully"
            )
        )
 });
 const updateProject = asynchandler(async(req, res) => {
     const { name, description } = req.body
     const { projectId } = req.params
    
     const project = await Project.findByIdAndUpdate(
        projectId,
        {
            name,
            description
        },
        {new: true}
     )
     if (!project) {
        throw new ApiError(404, "Project not found");
     }
     return res
       .status(200)
       .json(
        new ApiResponse(
            200,
            project,
            "project updated successfully"
        )
      );
 });
 const deleteProject = asynchandler(async(req, res) => {
     const {projectId} = req.params
     const project = await Project.findByIdAndDelete(projectId)

     if (!project) {
        throw new ApiError(404, "Project not found");
     }
     return res
       .status(200)
       .json(
        new ApiResponse(
            200,
            project,
            "project deleted successfully"
        )
      );
 });
 const addMembersToProject = asynchandler(async(req, res) => {
       const {email, role} = req.body
       const {projectId} = req.params
       const user = await User.findOne({email})

       if (!user) {
        throw new ApiError(404,"User does not exist");
       }
       await ProjectMember.findByIdAndUpdate(
         {
            user: new mongoose.Types.ObjectId(user._id),
            project: new mongoose.Types.ObjectId(projectId)
         },
         {
            user: new mongoose.Types.ObjectId(user._id),
            project: new mongoose.Types.ObjectId(projectId),
            role: role
         },
         {
            new: true,
            upsert: true
         }
       )
       return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                {},
                "Project member added successfully"
            )
        )
 });
 const getProjectMembers = asynchandler(async(req, res) => {
    const {projectId} = req.params
    const project = await Project.findById(req.params)

    if (!project) {
        throw new ApiError(404,"Project not found");
    }
    const projectMembers = await ProjectMember.aggregate([
        {
            $match: {
                project: new mongoose.Types.ObjectId(projectId),
            },
        },
        {
            $lookup: {
                from: "users",
                localField: "user",
                foreignField: "_id",
                as: "user",
                pipeline: [
                    {
                        $project: {
                            _id: 1,
                            username: 1,
                            fullname: 1,
                            avatar: 1
                        },
                    },
                ],
            },
        },
        {
            $addFields: {
                user: [
                    $arrayElemAt: ["user", 0]
                ]
            }
        }
    ])

 });
 const updateMemberRole = asynchandler(async(req, res) => {

 });
 const deleteMemberRole = asynchandler(async(req, res) => {

 });
 export{
    getProject,
    getProjectById,
    createProject,
    updateProject,
    deleteProject,
    addMembersToProject,
    getProjectMembers,
    updateMemberRole,
    deleteMemberRole
 }
