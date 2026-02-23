// Banner Generator - Figma Plugin
// テンプレートフレームを複製し、CSVデータでテキストを差し替える

figma.showUI(__html__, { width: 320, height: 380 });

figma.ui.onmessage = async (msg) => {
  if (msg.type !== 'generate') return;

  const { data, columns } = msg;

  // 選択中のフレームをテンプレートとして取得
  const selection = figma.currentPage.selection;
  if (selection.length === 0) {
    figma.ui.postMessage({ type: 'error', message: 'テンプレートとなるフレームを選択してください' });
    return;
  }

  const template = selection[0];
  if (template.type !== 'FRAME' && template.type !== 'COMPONENT' && template.type !== 'INSTANCE') {
    figma.ui.postMessage({ type: 'error', message: 'フレームまたはコンポーネントを選択してください' });
    return;
  }

  const templateWidth = template.width;
  const templateHeight = template.height;
  const gap = 40;

  // テンプレート内のテキストノードを取得し、フォントサイズで分類
  const textNodes = findTextNodes(template);
  if (textNodes.length === 0) {
    figma.ui.postMessage({ type: 'error', message: 'テンプレート内にテキストノードが見つかりません' });
    return;
  }

  // フォントサイズでソート（大きい順）→ 最大が headline、次が description
  const sorted = [...textNodes].sort((a, b) => getFontSize(b) - getFontSize(a));
  const headlineNode = sorted[0];
  const descriptionNode = sorted.length > 1 ? sorted[1] : null;

  // 使用フォントを事前にロード
  const fontsToLoad = new Set();
  for (const node of textNodes) {
    const fontName = node.fontName;
    if (fontName !== figma.mixed) {
      fontsToLoad.add(JSON.stringify(fontName));
    }
  }
  for (const fontStr of fontsToLoad) {
    await figma.loadFontAsync(JSON.parse(fontStr));
  }

  // テンプレートの基準位置
  const baseX = template.x;
  const baseY = template.y + templateHeight + gap;

  let count = 0;
  const generatedNodes = [];

  for (let i = 0; i < data.length; i++) {
    const row = data[i];
    const col = i % columns;
    const rowIdx = Math.floor(i / columns);

    // テンプレートを複製
    const clone = template.clone();
    clone.x = baseX + col * (templateWidth + gap);
    clone.y = baseY + rowIdx * (templateHeight + gap);

    // 複製内のテキストノードを差し替え
    const cloneTextNodes = findTextNodes(clone);
    const cloneSorted = [...cloneTextNodes].sort((a, b) => getFontSize(b) - getFontSize(a));

    // headline 差し替え
    if (row.headline && cloneSorted[0]) {
      cloneSorted[0].characters = row.headline;
    }

    // description 差し替え
    if (row.description && cloneSorted.length > 1) {
      cloneSorted[1].characters = row.description;
    }

    // headline/description 以外のカラムもテキスト名で照合
    for (const key of Object.keys(row)) {
      if (key === 'headline' || key === 'description') continue;
      for (const tn of cloneTextNodes) {
        if (tn.name.toLowerCase() === key.toLowerCase()) {
          tn.characters = row[key];
        }
      }
    }

    generatedNodes.push(clone);
    count++;
  }

  // 生成したバナーをすべて選択
  figma.currentPage.selection = generatedNodes;
  figma.viewport.scrollAndZoomIntoView(generatedNodes);

  figma.ui.postMessage({ type: 'done', count });
};

// ノード配下のすべてのテキストノードを再帰取得
function findTextNodes(node) {
  const result = [];
  if (node.type === 'TEXT') {
    result.push(node);
  }
  if ('children' in node) {
    for (const child of node.children) {
      result.push(...findTextNodes(child));
    }
  }
  return result;
}

// テキストノードのフォントサイズを取得
function getFontSize(textNode) {
  const size = textNode.fontSize;
  if (size === figma.mixed) {
    // mixed の場合は最初の文字のサイズを返す
    return textNode.getRangeFontSize(0, 1);
  }
  return size;
}
