// หน้าจอ: DOM และ event (CP5–CP6)
// main.ts ไม่มีกฎของระบบเอง ทุกปุ่มเรียกฟังก์ชันใน borrowRules.ts
// ลำดับทุกครั้ง: event → กฎ → saveItems → render
import type { Equipment } from "../types";
import { loadItems, saveItems } from "../data/store";
import {
  addItem,
  borrowItem,
  listAvailable,
  removeItem,
  returnItem,
} from "../domain/borrowRules";


// ผู้ยืมของแอปนี้
const USER_ID = "ก้อง";

// ---------- หา element ----------
// querySelector อาจได้ null และได้ type กว้าง ๆ เป็น Element
// จึงเช็คด้วย instanceof ก่อนใช้ (ห้ามใช้ ! หรือ as)
const list = document.querySelector("#equipment-list");
const summary = document.querySelector("#summary");
const message = document.querySelector("#message");
if (!(list instanceof HTMLUListElement)) throw new Error('ไม่พบ <ul id="equipment-list">');
if (!(summary instanceof HTMLParagraphElement)) throw new Error('ไม่พบ <p id="summary">');
if (!(message instanceof HTMLParagraphElement)) throw new Error('ไม่พบ <p id="message">');

const form = document.querySelector("#add-form");
const input = document.querySelector("#new-name");
if (!(form instanceof HTMLFormElement)) throw new Error('ไม่พบ <form id="add-form">');
if (!(input instanceof HTMLInputElement)) throw new Error('ไม่พบ <input id="new-name">');


// CP6: หา #add-form (HTMLFormElement) และ #new-name (HTMLInputElement) แบบเดียวกัน

// ---------- state ----------
// ข้อมูลอยู่ที่ตัวแปรนี้ที่เดียว หน้าจอวาดจากตัวแปรนี้
let items: Equipment[] = loadItems();

// ฟังก์ชันที่ใช้ element ข้างบน เขียนเป็น arrow function (const ... = () => {})
// ถ้าเขียน function render() {...} TS จะฟ้อง 'list' is possibly 'null' ทั้งที่เช็คแล้ว
// เพราะ function ถูกยกขึ้นไปไว้บนสุดของไฟล์ ก่อนบรรทัดที่เช็ค

// ---------- แสดงข้อความ ----------
// ส่งข้อความว่าง "" เพื่อซ่อน
const showMessage = (text: string, kind: "error" | "info" = "error"): void => {
  message.textContent = text;
  message.dataset.kind = kind;
  message.hidden = text === "";
};

// ---------- CP5 render ----------
const render = (current: readonly Equipment[]): void => {
  // 4. summary บอกจำนวนทั้งหมดและจำนวนที่ว่าง (ใช้ listAvailable)
  const availableCount = listAvailable(current).length;
  summary.textContent = `มีอุปกรณ์ ${current.length} รายการ · ว่าง ${availableCount}`;

  // 1. ล้างรายการเก่าทิ้งก่อน
  list.replaceChildren();

  // 2. วนสร้าง <li> ทีละชิ้นด้วย for...of
  for (const item of current) {
    const li = document.createElement("li");

    // <span> ข้อความ "กล้อง · ว่าง" หรือ "โปรเจกเตอร์ · อาจารย์ยืม"
    const label = document.createElement("span");
    const statusText =
      item.status === "available"
        ? "ว่าง"
        : `${item.borrowedBy ?? "ไม่ทราบ"}ยืม`;
    label.textContent = `${item.name} · ${statusText}`;

    // ปุ่ม "ยืม" หรือ "คืน"
    const toggleBtn = document.createElement("button");
    toggleBtn.type = "button";
    toggleBtn.textContent = item.status === "available" ? "ยืม" : "คืน";
    toggleBtn.dataset.action = item.status === "available" ? "borrow" : "return";
    toggleBtn.dataset.id = String(item.id);

    // ปุ่ม "ลบ"
    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.textContent = "ลบ";
    removeBtn.dataset.action = "remove";
    removeBtn.dataset.id = String(item.id);

    li.append(label, " ", toggleBtn, " ", removeBtn);
    list.append(li);
  }
};


// ---------- CP6 event ----------
// ฟอร์มเพิ่มอุปกรณ์
form.addEventListener("submit", (event) => {
  event.preventDefault();
  try {
    items = addItem(items, input.value);
    saveItems(items);
    render(items);
    input.value = "";
    showMessage("");
  } catch (err) {
    showMessage(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
  }
});

// ปุ่มในรายการ (event delegation: ผูก click ที่ list ครั้งเดียว)
list.addEventListener("click", (event) => {
  const button = event.target;
  if (!(button instanceof HTMLButtonElement)) return;

  const id = Number(button.dataset.id);
  const action = button.dataset.action;

  try {
    if (action === "borrow") {
      items = borrowItem(items, id, USER_ID);
    } else if (action === "return") {
      items = returnItem(items, id);
    } else if (action === "remove") {
      items = removeItem(items, id);
    } else {
      return;
    }

    saveItems(items);
    render(items);
    showMessage("");
  } catch (err) {
    showMessage(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
  }
});


render(items);
showMessage(`ยืมในชื่อ ${USER_ID}`, "info");
