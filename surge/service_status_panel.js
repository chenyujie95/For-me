const args = {};
for (const part of (typeof $argument === "string" ? $argument : "").split("&")) {
  const index = part.indexOf("=");
  if (index > 0) args[decodeURIComponent(part.slice(0, index).trim())] = decodeURIComponent(part.slice(index + 1).trim());
}

function fail(message) {
  $done({ title: args.title || "服务状态", content: message, icon: "exclamationmark.triangle", "icon-color": "#C8463D" });
}

function clock(seconds) {
  const date = new Date(seconds * 1000);
  const pad = (value) => String(value).padStart(2, "0");
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

if (!args.url || !args.id) {
  fail("模块参数缺少 url 或 id");
} else if (!/^https?:\/\//.test(args.url)) {
  fail("请在模块参数 base 里填写状态地址");
} else {
  $httpClient.get({ url: args.url, timeout: 8 }, (error, response, data) => {
    if (error) return fail(`获取失败：${error}`);
    let payload;
    try {
      payload = JSON.parse(data);
    } catch (parseError) {
      return fail(`获取失败：HTTP ${response ? response.status : "?"}`);
    }
    if (payload.error) return fail(`服务器端出错：${payload.error}`);
    if (!response || response.status !== 200) return fail(`获取失败：HTTP ${response ? response.status : "?"}`);
    const node = (payload.nodes || []).find((item) => String(item.id) === String(args.id));
    if (!node) return fail(`找不到节点 ${args.id}`);
    $done({
      title: `${node.title}\u3000\u3000${clock(payload.generated_at)}`,
      content: node.content,
      icon: node.icon,
      "icon-color": node["icon-color"],
    });
  });
}
