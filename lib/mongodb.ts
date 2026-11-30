import { MongoClient } from "mongodb";

const uri = process.env.BETTER_AUTH_DB_URL;

if (!uri) {
    throw new Error("BETTER_AUTH_DB_URL is not configured.");
}

const mongoUri: string = uri;

const globalForMongo = globalThis as unknown as {
    hireloopMongoClient?: Promise<MongoClient>;
};

function getClient() {
    if (!globalForMongo.hireloopMongoClient) {
        globalForMongo.hireloopMongoClient = new MongoClient(mongoUri).connect();
    }

    return globalForMongo.hireloopMongoClient;
}

export async function getJobsDb() {
    const client = await getClient();
    return client.db("hireloopdb");
}
