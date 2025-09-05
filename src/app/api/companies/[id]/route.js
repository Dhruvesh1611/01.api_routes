import clientPromise from "../../../../lib/mongodb";
import { ObjectId } from "mongodb";
import { NextResponse } from "next/server";

export async function GET(request, { params }) {
  const { id } = params;

  if (!id || !ObjectId.isValid(id)) {
    return NextResponse.json({ message: "Invalid ID provided" }, { status: 400 });
  }

  try {
    const client = await clientPromise;
    const database = client.db("test");
    const collection = database.collection("companies");

    const company = await collection.findOne({ _id: new ObjectId(id) });

    if (!company) {
      return NextResponse.json({ message: "Company not found" }, { status: 404 });
    }

    const cleanCompany = { ...company, _id: company._id.toString() };

    return NextResponse.json(cleanCompany);
  } catch (error) {
    console.error("Failed to fetch company:", error);
    return NextResponse.json(
      { message: "Failed to fetch company", error: String(error) },
      { status: 500 }
    );
  }
}

export async function PUT(request, { params }) {
  const { id } = params;

  if (!id || !ObjectId.isValid(id)) {
    return NextResponse.json({ message: "Invalid ID provided" }, { status: 400 });
  }

  try {
    const client = await clientPromise;
    const body = await request.json();
    
    const database = client.db("test");
    const collection = database.collection("companies");

    const result = await collection.updateOne(
      { _id: new ObjectId(id) },
      { $set: body }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json({ message: "Company not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Company updated successfully" });
  } catch (error) {
    console.error("Failed to update company:", error);
    return NextResponse.json(
      { message: "Failed to update company", error: String(error) },
      { status: 500 }
    );
  }
}
