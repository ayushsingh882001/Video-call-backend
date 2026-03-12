import User from "../model/User.js";
import FriendRequest from "../model/friendRequest.js";

export async function getRecommendedUsers(req, res) {
  try {
    const currentUserId = req.user?._id;

    const recommendedUsers = await User.find({
      _id: { $ne: currentUserId },
      friends: { $nin: [currentUserId] },
      // isOnboarded filter hata diya taaki users dikhen
    }).select("-password");

    res.status(200).json(recommendedUsers);
  } catch (error) {
    console.log("Error in getRecommendedUsers:", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
}




export async function getMyFriends(req, res) {
  try {
    const user = await User.findById(req.user.id)
      .select("friends")
      .populate(
        "friends",
        "fullname profilePic nativelanguage learninglanguage",
      );

    res.status(200).json(user.friends);
  } catch (error) {}
}

export const sendFriendRequest = async (req, res) => {
  const recipientId = req.params.id;

  if (!recipientId) {
    return res.status(400).json({ message: "Recipient ID is required" });
  }

  const recipient = await User.findById(recipientId);
  if (!recipient) {
    return res.status(400).json({ message: "Recipient not found" });
  }

  const alreadyRequested = await FriendRequest.findOne({
    sender: req.user._id,
    recipient: recipientId,
  });
  if (alreadyRequested) {
    return res.status(400).json({ message: "Friend request already sent" });
  }

  // send request
  const request = await FriendRequest.create({
    sender: req.user._id,
    recipient: recipientId,
  });

  res.status(201).json({ message: "Friend request sent", request });
};



export async function acceptFriendRequest(req, res) {
  try {
    const { id: requestId } = req.params;

    const friendRequest = await FriendRequest.findById(requestId);

    if (!friendRequest) {
      return res.status(404).json({ message: "Friend Request not found" });
    }

    // sirf recipient accept kar sakta hai
    if (friendRequest.recipient.toString() !== req.user.id) {
      return res
        .status(403)
        .json({ message: "You are not authorized to accept this request" });
    }

    // ✅ FIXED
    friendRequest.status = "accepted";
    await friendRequest.save();

    // dono users ki friends list update
    await User.findByIdAndUpdate(friendRequest.sender, {
      $addToSet: { friends: friendRequest.recipient },
    });

    await User.findByIdAndUpdate(friendRequest.recipient, {
      $addToSet: { friends: friendRequest.sender },
    });

    res.status(200).json({ message: "Friend Request Accepted" });
  } catch (error) {
    console.log("Error in acceptFriendRequest controller:", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
}



export async function getFriendRequest(req, res) {
  try {
    const incomingReqs = await FriendRequest.find({
      recipient: req.user.id,
      status: "pending",
    }).populate("sender", "fullname profilePic");

    const acceptedReqs = await FriendRequest.find({
      sender: req.user.id,
      status: "accepted",
    }).populate("recipient", "fullname profilePic");

    res.status(200).json({ incomingReqs, acceptedReqs });
  } catch (error) {
    console.log(
      "Error in getPendingFriendRequests controller",
      error.message
    );
    res.status(500).json({ message: "Internal Server Error" });
  }
}


export async function getOutgoingFriendReqs(req,res) {
  try {
    const outgoingRequests=await FriendRequest.find({
      sender:req.user.id,
      status:"pending"
    }).populate("recipient","fullname profilePic nativeLanguage learningLanguage")
    res.status(200).json(outgoingRequests)
  } catch (error) {
    console.log("Error in getOutgoingFriendReqs controller", error.message)
    res.status(500).json({message:"Internal Server Error"})
  }
}