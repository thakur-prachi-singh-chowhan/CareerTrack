const express = require("express");
const mongoose = require("mongoose");
const Application = require("../models/Application");
const protect = require("../middleware/authMiddleware");

const router = express.Router();

// ADD APPLICATION
// ADD APPLICATION
router.post("/", protect, async (req, res) => {
    try {
        const {
            company,
            role,
            location,
            applicationDate,
            deadline,
            status,
            notes
        } = req.body;

        // Required fields
        if (
            typeof company !== "string" ||
            typeof role !== "string" ||
            !company.trim() ||
            !role.trim()
        ) {
            return res.status(400).json({
                message: "Company and role are required"
            });
        }

        // Validate optional text fields
        if (
            (location !== undefined && typeof location !== "string") ||
            (notes !== undefined && typeof notes !== "string") ||
            (status !== undefined && typeof status !== "string")
        ) {
            return res.status(400).json({
                message: "Invalid field types"
            });
        }

        // Validate dates
        if (
            (applicationDate !== undefined &&
                (typeof applicationDate !== "string" ||
                    isNaN(Date.parse(applicationDate)))) ||
            (deadline !== undefined &&
                (typeof deadline !== "string" ||
                    isNaN(Date.parse(deadline))))
        ) {
            return res.status(400).json({
                message: "Invalid date format"
            });
        }

        const application = await Application.create({
            user: req.userId,
            company,
            role,
            location,
            applicationDate,
            deadline,
            status,
            notes
        });

        res.status(201).json({
            message: "Application added successfully",
            application
        });

    } catch (error) {
        res.status(400).json({
            message: "Unable to add application"
        });
    }
});




// GET APPLICATIONS - SEARCH AND FILTER
// GET APPLICATIONS - SEARCH AND FILTER
router.get("/", protect, async (req, res) => {
    try {
        const { search, status } = req.query;

        const allowedStatuses = [
            "Applied",
            "Interview",
            "Selected",
            "Rejected",
            "Offer"
        ];

        // Validate search
        if (
            search !== undefined &&
            (typeof search !== "string" || search.length > 100)
        ) {
            return res.status(400).json({
                message: "Invalid search query"
            });
        }

        // Validate status
        if (
            status !== undefined &&
            (typeof status !== "string" ||
                !allowedStatuses.includes(status))
        ) {
            return res.status(400).json({
                message: "Invalid application status"
            });
        }

        const filter = {
            user: req.userId
        };

        if (search) {
            const safeSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

            filter.$or = [
                { company: { $regex: safeSearch, $options: "i" } },
                { role: { $regex: safeSearch, $options: "i" } }
            ];
        }

        if (status) {
            filter.status = status;
        }

        const applications = await Application.find(filter)
            .sort({ createdAt: -1 });

        res.status(200).json({
            count: applications.length,
            applications
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to fetch applications"
        });
    }
});

// DASHBOARD STATISTICS
router.get("/stats", protect, async (req, res) => {
    try {
        const stats = await Application.aggregate([
            {
                $match: {
                    user: new mongoose.Types.ObjectId(req.userId)
                }
            },
            {
                $group: {
                    _id: null,
                    totalApplications: { $sum: 1 },
                    applied: {
                        $sum: {
                            $cond: [{ $eq: ["$status", "Applied"] }, 1, 0]
                        }
                    },
                    interviews: {
                        $sum: {
                            $cond: [{ $eq: ["$status", "Interview"] }, 1, 0]
                        }
                    },
                    selected: {
                        $sum: {
                            $cond: [{ $eq: ["$status", "Selected"] }, 1, 0]
                        }
                    },
                    rejected: {
                        $sum: {
                            $cond: [{ $eq: ["$status", "Rejected"] }, 1, 0]
                        }
                    }
                }
            }
        ]);

        res.status(200).json(
            stats[0] || {
                totalApplications: 0,
                applied: 0,
                interviews: 0,
                selected: 0,
                rejected: 0
            }
        );

    } catch (error) {
        res.status(500).json({
            message: "Unable to fetch dashboard statistics"
        });
    }
});


// UPDATE APPLICATION
// UPDATE APPLICATION
router.put("/:id", protect, async (req, res) => {
    try {
        // Validate application ID
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid application ID"
            });
        }

        const allowedFields = [
            "company",
            "role",
            "location",
            "applicationDate",
            "deadline",
            "status",
            "notes"
        ];

        const updates = {};

        // Reject unknown fields
        const receivedFields = Object.keys(req.body);

        const invalidFields = receivedFields.filter(
            field => !allowedFields.includes(field)
        );

        if (invalidFields.length > 0) {
            return res.status(400).json({
                message: "Invalid fields provided"
            });
        }

        // Copy allowed fields
        allowedFields.forEach(field => {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        });

        // Reject empty update
        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: "No valid fields provided"
            });
        }

        // Validate text fields
        const textFields = [
            "company",
            "role",
            "location",
            "notes",
            "status"
        ];

        for (const field of textFields) {
            if (
                updates[field] !== undefined &&
                typeof updates[field] !== "string"
            ) {
                return res.status(400).json({
                    message: `Invalid ${field} type`
                });
            }
        }

        // Validate required fields
        if (
            (updates.company !== undefined &&
                !updates.company.trim()) ||
            (updates.role !== undefined &&
                !updates.role.trim())
        ) {
            return res.status(400).json({
                message: "Company and role cannot be empty"
            });
        }

        // Validate status
        const allowedStatuses = [
            "Applied",
            "Interview",
            "Selected",
            "Rejected",
            "Offer"
        ];

        if (
            updates.status !== undefined &&
            !allowedStatuses.includes(updates.status)
        ) {
            return res.status(400).json({
                message: "Invalid application status"
            });
        }

        // Validate dates
        for (const field of ["applicationDate", "deadline"]) {
            if (
                updates[field] !== undefined &&
                (
                    typeof updates[field] !== "string" ||
                    isNaN(Date.parse(updates[field]))
                )
            ) {
                return res.status(400).json({
                    message: "Invalid date format"
                });
            }
        }

        // Update only the logged-in user's application
        const application = await Application.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.userId
            },
            { $set: updates },
            {
                new: true,
                runValidators: true
            }
        );

        if (!application) {
            return res.status(404).json({
                message: "Application not found"
            });
        }

        res.status(200).json({
            message: "Application updated successfully",
            application
        });

    } catch (error) {
        res.status(400).json({
            message: "Unable to update application"
        });
    }
});
// DELETE APPLICATION
router.delete("/:id", protect, async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid application ID"
            });
        }

        const application = await Application.findOneAndDelete({
            _id: req.params.id,
            user: req.userId
        });

        if (!application) {
            return res.status(404).json({
                message: "Application not found"
            });
        }

        res.status(200).json({
            message: "Application deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to delete application"
        });
    }
});

module.exports = router;