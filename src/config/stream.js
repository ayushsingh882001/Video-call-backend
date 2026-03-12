import { StreamChat } from "stream-chat";
import dotenv from "dotenv";
dotenv.config();

const apiKey = process.env.STREAM_API_KEY;
const apiSecret = process.env.STREAM_API_SECRET;

if (!apiKey || !apiSecret) {
  console.error("Stream API Key or Secret is missing");
}

const streamClient = StreamChat.getInstance(apiKey, apiSecret);

export const upsertStreamUser = async (userData) => {
  try {
    if (!userData?.id) {
      throw new Error("Stream user ID is required");
    }

    await streamClient.upsertUser({
      id: userData.id,
      name: userData.name,
      email: userData.email,
      image: userData.profilePic,
    });

    return userData;
  } catch (error) {
    console.error("Error upserting Stream user:", error);
    throw error;
  }
};

export const generateStreamToken = (userId) => {
  try {
    const userIdstr = userId.toString(); // ✅ FIXED
    return streamClient.createToken(userIdstr);
  } catch (error) {
    console.log("Error generating Stream token:", error);
  }
};
