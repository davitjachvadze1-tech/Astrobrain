import { handleChatRequest, type NodeReq, type NodeRes } from './_gemini.js';

export default async function handler(req: NodeReq, res: NodeRes): Promise<void> {
  await handleChatRequest(req, res);
}
