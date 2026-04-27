const express = require("express");
const router = express.Router();
const { contentController } = require("../controllers");

/**
 * @swagger
 * /content/live/{teacherId}:
 *   get:
 *     summary: Get live content for a teacher
 *     tags: [Content]
 *     parameters:
 *       - in: path
 *         name: teacherId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Teacher ID
 *     responses:
 *       200:
 *         description: Live content retrieved or no content broadcasting
 *         content:
 *           application/json:
 *             schema:
 *               oneOf:
 *                 - type: object
 *                   properties:
 *                     success:
 *                       type: boolean
 *                       example: true
 *                     message:
 *                       type: string
 *                     data:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: integer
 *                         title:
 *                           type: string
 *                         subject:
 *                           type: string
 *                         file_url:
 *                           type: string
 *                 - type: object
 *                   properties:
 *                     success:
 *                       type: boolean
 *                       example: true
 *                     message:
 *                       type: string
 *                     data:
 *                       type: null
 */
router.get("/live/:teacherId", contentController.getLiveContent);

module.exports = router;
