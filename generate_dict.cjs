const fs = require('fs');

const inputFile = 'C:\\Users\\Hallyo7.DESKTOP-5DRGF05\\.gemini\\antigravity\\brain\\41eb69c2-25a7-4fd4-b196-8741608769dd\\.system_generated\\steps\\371\\content.md';
const outputFile = 'c:\\Users\\Hallyo7.DESKTOP-5DRGF05\\Downloads\\wltlrrpdla\\src\\data\\words.json';

// User explicitly requested these
const explicitHardWords = [
  "마그네슘", "왕듸", "시욹", "이리듐", "슘페터", "윰라대왕",
  "루테늄", "리튬", "나트륨", "칼륨", "바륨", "베릴륨", "스트론튬",
  "프랑슘", "라듐", "스칸듐", "이트륨", "티타늄", "지르코늄",
  "하프늄", "바나듐", "크롬", "몰리브덴", "텅스텐", "테크네튬",
  "오스뮴", "이리듐", "백금", "카드뮴", "갈륨", "인듐", "탈륨",
  "게르마늄", "비소", "안티몬", "비스무트", "폴로늄", "아스타틴",
  "악마", "사기꾼", "역사", "원자", "미립자", "기쁨", "기름", "나침반"
];

const content = fs.readFileSync(inputFile, 'utf-8');
const lines = content.split('\n');

const wordSet = new Set(explicitHardWords);

for (const line of lines) {
  const word = line.trim();
  // match pure korean words of length 2~5
  if (/^[가-힣]{2,5}$/.test(word)) {
    wordSet.add(word);
  }
}

// Convert back to array
const words = Array.from(wordSet);

const jsonContent = JSON.stringify({ words: words });

fs.writeFileSync(outputFile, jsonContent, 'utf-8');
console.log(`Generated words.json with ${words.length} words.`);
