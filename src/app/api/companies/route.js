import clientPromise from "../../../lib/mongodb";
import { NextResponse } from "next/server";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const page = parseInt(searchParams.get("page") || "1", 10);
  const limit = parseInt(searchParams.get("limit") || "10", 10);
  const skip = (page - 1) * limit;

  try {
    const client = await clientPromise;
    const database = client.db("test");
    const collection = database.collection("companies");

    const companies = await collection.find({}).skip(skip).limit(limit).toArray();
    const totalCompanies = await collection.countDocuments();

    const cleanCompanies = companies.map(c => ({ ...c, _id: c._id.toString() }));

    return NextResponse.json({
      page,
      limit,
      totalPages: Math.ceil(totalCompanies / limit),
      totalItems: totalCompanies,
      data: cleanCompanies,
    });
  } catch (error) {
    console.error("Failed to fetch companies:", error);
    return NextResponse.json(
      { message: "Failed to fetch companies", error: String(error) },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const client = await clientPromise;
    const body = await request.json();
    const { name, location } = body;

    if (!name || !location) {
      return NextResponse.json(
        { message: "Missing required fields: name and location" },
        { status: 400 }
      );
    }

    const database = client.db("test");
    const collection = database.collection("companies");

    const result = await collection.insertOne({ name, location });

    return NextResponse.json(
      { message: "Company inserted successfully", insertedId: result.insertedId },
      { status: 201 }
    );
  } catch (error) {
    console.error("Failed to insert company:", error);
    return NextResponse.json(
      { message: "Failed to insert company", error: String(error) },
      { status: 500 }
    );
  }
}
