import express from "express";
import {
  acceptFriendRequest,
  getFriendRequest,
  getMyFriends,
  getOutgoingFriendReqs,
  getRecommendedUsers,
  sendFriendRequest,
} from "../controller/userController.js";
import { protectRoute } from "../middleware/auth.middleware.js";
const router = express.Router();

router.use(protectRoute);

router.get("/", protectRoute, getRecommendedUsers);

router.get("/friends", protectRoute, getMyFriends);

router.post("/friend-request/:id", protectRoute, sendFriendRequest);

router.post("/friend-request/:id/accept", protectRoute, acceptFriendRequest);

router.get("/friend-requests", protectRoute, getFriendRequest);

router.get("/outgoing-friend-requests", protectRoute, getOutgoingFriendReqs);


export default router;
