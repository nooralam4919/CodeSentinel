import "dotenv/config";
import { ChatGroq }     from "@langchain/groq";
import { TavilySearch } from "@langchain/tavily";

const GroqApi   = process.env.GROQ_API_KEY;
const TavilyApi = process.env.TAVILY_API_KEY;

if (!GroqApi) throw new Error("GROQ_API_KEY is not set");

// Tavily is optional — the LLM works without web search
export const tools = TavilyApi
    ? [ new TavilySearch({ tavilyApiKey: TavilyApi, maxResults: 4, topic: "general" }) ]
    : [];

const baseLlm = new ChatGroq({
    apiKey: GroqApi,
    model: "openai/gpt-oss-120b",
    temperature: 0.9,
});

export const llm = tools.length > 0 ? baseLlm.bindTools(tools) : baseLlm;
