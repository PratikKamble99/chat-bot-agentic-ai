import readline from "node:readline";

import { Groq } from "groq-sdk";
import { tavily } from "@tavily/core";

const groq = new Groq({
  apiKey: process.env.GROQ_AI_API_KEY,
});

const tvly = tavily({ apiKey: process.env.TAVILY_API_KEY });

const messages = [
  {
    role: "system",
    // content: `You are my smart personal assistant who answer asked questions.
    //       You have to access following tools:
    //       1. webSearch({ query }:{ query: string}) //Give me the latest and real time information of asked question from web searching.
    //       `,
    content: `You are my smart personal assistant who answers questions.  
      You have access to the following tool:  
      1. webSearch({ query }: { query: string })  
        // Use this tool to get the latest and real-time information from the web.
      

      don't mention tool unless needed
      Here are some examples of how to use the tool:

      User: What is the launch date of iPhone 17?
      Assistant: (use search tool get result)

      Q: Who won the FIFA World Cup in 2022?
      A: (use search tool get result)

      Q: What is the current weather in Paris?
      A: (use search tool get result)

      Q: Tell me about the capital of France.
      A: The capital of France is Paris.

      Q: What is the latest news about SpaceX?
      A: (use search tool get result)

      If the answer requires up-to-date or real-time information, use the webSearch tool. Otherwise, answer directly.`,
  },
  // {
  //   role: "user",
  //   content: "Tell me what is iphone 17 launch date",
  // },
];

function askQuestion(rl, prompt) {
  return new Promise((resolve) => rl.question(prompt, resolve));
}

async function main() {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  while (true) {
    const question = await askQuestion(rl, "You: ");

    if (question == "bye") {
      rl.close();
      break;
    }

    messages.push({
      role: "user",
      content: question,
    });

    while (true) {
      const chatCompletion = await groq.chat.completions.create({
        temperature: 0,
        // response_format: { type: "json_object" },
        model: "openai/gpt-oss-20b",
        // model: "llama-3.3-70b-versatile",
        messages: messages,
        tools: [
          {
            type: "function",
            function: {
              name: "webSearch", // Your function name
              description:
                "Give me the latest and real time information of asked question from web searching.",
              parameters: {
                // it is arguments which is passed in tool function
                type: "object",
                properties: {
                  query: {
                    type: "string",
                    description: "The search query to perform to search on",
                  },
                },
                required: ["query"], // required properties which paased in function
              },
            },
          },
        ],
        tool_choice: "auto", // this definds model will  decide that it willsend normal response or sent from tool calling
      });

      const message = chatCompletion.choices[0].message;

      if (!message.tool_calls) {
        console.log(`Assistant: ${chatCompletion.choices[0].message.content}`);
        messages.push({
          role: "assistant",
          content: message.content,
        });
        break;
      }

      const toolCalls = message.tool_calls;

      for (const tool of toolCalls) {
        const functionName = tool.function.name;
        //   const functionArguments = tool.function.arguments;
        const functionArguments = tool.function.arguments;

        // console.log(functionArguments)

        if (functionName === "webSearch") {
          console.log(JSON.parse(functionArguments));
          const result = await webSearch(JSON.parse(functionArguments));
          messages.push({
            tool_call_id: tool.id,
            role: "tool",
            name: functionName,
            content: result,
          });
        }
      }
    }
  }
}

async function webSearch({ query }) {
  console.log("Calling tool...");
  const response = await tvly.search(query, { maxResults: 3 });

  const finalResult = response.results
    .map((result) => result.content)
    .join(" ");

  return finalResult;
}

main();
