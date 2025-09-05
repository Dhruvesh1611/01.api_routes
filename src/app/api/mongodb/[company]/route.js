import clientPromise from "../../../../lib/mongodb";
import { NextResponse } from "next/server";

export async function GET(request, { params }) {
  try {
    const client = await clientPromise;
    console.log('Received params:', params);
    const { company } = params;
    if (!company) {
      console.error('No company param provided');
      return new Response(JSON.stringify({ error: 'No company param provided' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    const db = client.db("test"); // database name
    const coll = db.collection("companies"); // collection name

    const query = { name: { $regex: `^${company}$`, $options: "i" } };
    console.log('MongoDB query:', query);
    const docs = await coll.find(query).toArray();
    console.log('Query result:', docs);
    const cleanDocs = docs.map(d => ({ ...d, _id: d._id.toString() }));

    return NextResponse.json(cleanDocs);
  } catch (err) {
    console.error('Error in GET /api/mongodb/[company]:', err);
    return new Response(JSON.stringify({ error: String(err), stack: err?.stack }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
