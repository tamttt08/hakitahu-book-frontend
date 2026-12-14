export function parseChatContent(raw) {
  const text = String(raw || '');
  if (text.startsWith('[IMAGE:')) {
    const url = text.slice(7, text.endsWith(']') ? -1 : undefined).trim();
    return { type: 'image', url };
  }
  if (text.startsWith('[PRODUCT:')) {
    try {
      const jsonStr = text.slice(9, text.endsWith(']') ? -1 : undefined);
      const product = JSON.parse(jsonStr);
      return { type: 'product', product };
    } catch {
      return { type: 'text', text };
    }
  }
  return { type: 'text', text };
}

export function formatChatPreview(raw) {
  const parsed = parseChatContent(raw);
  if (parsed.type === 'image') return '[Hình ảnh]';
  if (parsed.type === 'product') return `[Sản phẩm] ${parsed.product?.title || ''}`;
  return parsed.text;
}
