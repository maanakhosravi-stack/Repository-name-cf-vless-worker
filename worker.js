import { connect } from "cloudflare:sockets";

const UUID = "11111111-1111-1111-1111-111111111111"; // میتونی بعداً UUID خودت رو بزاری

export default {
  async fetch(request) {

    if (request.headers.get("Upgrade") !== "websocket") {
      return new Response("VLESS Worker Online", { status: 200 });
    }

    const pair = new WebSocketPair();
    const client = pair[0];
    const ws = pair[1];

    ws.accept();

    const tcp = connect({
      hostname: "www.cloudflare.com",
      port: 443,
    });

    const writer = tcp.writable.getWriter();
    const reader = tcp.readable.getReader();

    ws.addEventListener("message", async (event) => {
      await writer.write(event.data);
    });

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      ws.send(value);
    }

    return new Response(null, { status: 101, webSocket: client });
  }
};
