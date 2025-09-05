import clientPromise from "../../../../lib/mongodb";
import { NextResponse } from "next/server";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const city = searchParams.get("city");
  const minBase = searchParams.get("minBase");
  const skill = searchParams.get("skill");

  const query = {};

  if (city) {
    query.location = { $regex: `^${city}$`, $options: "i" };
  }

  if (minBase) {
    query.base = { $gte: parseInt(minBase, 10) };
  }

  if (skill) {
    query.skills = { $in: [skill] };
  }

  try {
    const client = await clientPromise;
    const database = client.db("test");
    const collection = database.collection("companies");

    const companies = await collection.find(query).toArray();
    const cleanCompanies = companies.map(c => ({ ...c, _id: c._id.toString() }));

    return NextResponse.json(cleanCompanies);
  } catch (error) {
    console.error("Failed to search companies:", error);
    return NextResponse.json(
      { message: "Failed to search companies", error: String(error) },
      { status: 500 }
    );
  }
}
