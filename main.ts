import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {z} from "zod";


const server = new McpServer({
    name: "weather server",
    version: "1.0.0",
    description: "weather server",
});


//tool is a function that takes a name, a description, and a schema and returns a tool
server.tool(
    "get-weather",
    "Tool to get the weather for a given city", {
        city: z.string().describe("The city to get the weather for"),
    },

    async ({ city }) => {

        const responce = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=10&language=en&format=json`)
        const data = await responce.json()
        if (data.results.length === 0) {
            return {
                content: [
                    {
                        type: "text",
                        text: `sorry, could npt find city named "${city}"`,
                    }
                ]
            };
        }

        const weatherResponse = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${data.results[0].latitude}&longitude=${data.results[0].longitude}&hourly=temperature_2m,relative_humidity_2m,rain,snowfall,precipitation,showers&current=temperature_2m,relative_humidity_2m,precipitation,rain`)
        const weatherData = await weatherResponse.json()


        return {
            content: [
                {
                    type: "text",
                    text: JSON.stringify(weatherData),
                }
            ]
        };
    },
    
);


//transport is how a ai communicates with the server
//stdio local development can use this to communicate with the server
async function main() {
    const transport = new StdioServerTransport();
    await server.connect(transport);
}

main().catch(console.error);



