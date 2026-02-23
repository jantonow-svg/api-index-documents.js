import { openai } from "../lib/openai.js";
import { index } from "../lib/pinecone.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { documents, model } = req.body;

  for (const doc of documents) {
    const embedding = await openai.embeddings.create({
      model: "text-embedding-3-small",
      input: doc.text,
    });

    await index.upsert([
      {
        id: doc.id,
        values: embedding.data[0].embedding,
        metadata: {
          text: doc.text,
          model: model,
          type: doc.type
        }
      }
    ]);
  }

  return res.status(200).json({ status: "Indexação concluída" });
}
