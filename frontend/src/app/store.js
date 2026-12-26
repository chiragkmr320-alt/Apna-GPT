import {configureStore} from "@reduxjs/toolkit"
import conversationReducer from "../features/chat/State/conversation.slice.js"
export const store = configureStore({
  reducer: { conversation: conversationReducer },
  // Access tokens are intentionally kept out of browser storage and production devtools.
  devTools: import.meta.env.DEV,
});