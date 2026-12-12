
export type DiffType = 'equal' | 'insert' | 'delete';
export type DiffPart = { type: DiffType; value: string };

export const computeDiff = (text1: string, text2: string): DiffPart[] => {
  // Simple word-based diff
  const words1 = text1.split(/\s+/);
  const words2 = text2.split(/\s+/);
  
  // This is a naive implementation for demo purposes. 
  // A full Myers diff algorithm would be larger.
  // We'll use a simple matching approach.
  
  const diff: DiffPart[] = [];
  let i = 0;
  let j = 0;
  
  while (i < words1.length || j < words2.length) {
    if (i < words1.length && j < words2.length && words1[i] === words2[j]) {
      diff.push({ type: 'equal', value: words1[i] + ' ' });
      i++;
      j++;
    } else if (j < words2.length && (i >= words1.length || !words1.includes(words2[j], i))) {
       // Present in 2 but not 1 (Insert)
       diff.push({ type: 'insert', value: words2[j] + ' ' });
       j++;
    } else if (i < words1.length) {
       // Present in 1 but not 2 (Delete)
       diff.push({ type: 'delete', value: words1[i] + ' ' });
       i++;
    } else {
       i++;
       j++;
    }
  }
  return diff;
};
