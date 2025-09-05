import clientPromise from "../../../../lib/mongodb";
import { NextResponse } from "next/server";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const location = searchParams.get("location");

  const query = {};

  if (location) {
    query.location = { $regex: `^${location}$`, $options: "i" };
  }

  try {
    const client = await clientPromise;
    const database = client.db("test");
    const collection = database.collection("companies");

    const count = await collection.countDocuments(query);

    const response = location ? { location, count } : { totalCompanies: count };

    return NextResponse.json(response);
  } catch (error) {
    console.error("Failed to count companies:", error);
    return NextResponse.json(
      { message: "Failed to count companies", error: String(error) },
      { status: 500 }
    );
  }
}
