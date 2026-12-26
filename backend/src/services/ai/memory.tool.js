import { upsertContext , getContextByUserId } from "../../DAO/context.dao.js";
import * as z from "zod"
import {tool} from "langchain"

export const getUserContext = tool(
    async(_state, config) => {
        const {userId } = config.configurable
        const context = await getContextByUserId(userId);
        return context.context
    },
    {
        name:"getUserContext",
        description:`use this to get the current user context `,
        schema:z.object({})
    }
)

export const setUserConntext = tool(
    async({context} , config)=>{
        const {userId} = config.configurable;
        const updatedContext = await upsertContext(context,userId);
        return updatedContext.context;
    },{
        name:"setUserContext",
        description:`use this to create or update the current user context
        user this tool:
        -when you know something new about the user that will last long day/weeks/months/years. `,
        schema:z.object({
            context:z.string()
        })
    }
)