import { Contact, ContactFormData, ContactTag } from "@/types";
import axiosInstance from "@/utils/axiosInstance";

// Map giá trị enum tiếng Việt sang enum backend
const tagMapping: Record<ContactTag, string> = {
  [ContactTag.Family]: "FAMILY",
  [ContactTag.Friend]: "FRIEND",
  [ContactTag.Colleague]: "COLLEAGUE",
  [ContactTag.Other]: "OTHER",
};

// Map ngược từ backend sang frontend
const reverseTagMapping: Record<string, ContactTag> = {
  "FAMILY": ContactTag.Family,
  "FRIEND": ContactTag.Friend,
  "COLLEAGUE": ContactTag.Colleague,
  "OTHER": ContactTag.Other,
};


// Lấy danh sách danh ba
export const getContacts = async (): Promise<Contact[]> => {
  const res = await axiosInstance.get("/contacts");
  return res.data.map((contact: any) => ({
    ...contact,
    tag: reverseTagMapping[contact.tag] || contact.tag,
    isBlocked: contact.blocked || false,
  }));
};

// Xóa liên hệ theo ID
export const deleteContactById = async (id: string): Promise<void> => {
  await axiosInstance.delete(`/contacts/${id}`);
};

// Thêm liên hệ mới
export const createContact = async (contact: Omit<ContactFormData, "id">): Promise<Contact> => {
  const mappedContact = {
    ...contact,
    tag: tagMapping[contact.tag], 
  };
  const res = await axiosInstance.post("/contacts", mappedContact);
  const createdContact = res.data;
  return {
    ...createdContact,
    tag: reverseTagMapping[createdContact.tag] || createdContact.tag,
    isBlocked: createdContact.blocked || false,
  };
};

// Cập nhật liên hệ
export const updateContact = async (id: string, data: Omit<ContactFormData, "id">): Promise<Contact> => {
  const mappedData = {
    ...data,
    tag: tagMapping[data.tag], 
  };
  const res = await axiosInstance.put(`/contacts/${id}`, mappedData);
  const contact = res.data;
  return {
    ...contact,
    tag: reverseTagMapping[contact.tag] || contact.tag,
    isBlocked: contact.blocked || false,
  };
};

// Lấy chi tiết liên hệ theo ID
export const getContactById = async (id: string): Promise<Contact> => {
  const res = await axiosInstance.get(`/contacts/${id}`);
  const contact = res.data;
  return {
    ...contact,
    tag: reverseTagMapping[contact.tag] || contact.tag,
    isBlocked: contact.blocked || false,
  };
};

// Cập nhật trạng thái chặn liên hệ
export const toggleBlockContact = async (id: string): Promise<Contact> => {
  const res = await axiosInstance.patch(`/contacts/${id}/toggle-block`);
  const data = res.data;

  // Đồng bộ key giữa backend và frontend
  return {
    ...data,
    isBlocked: data.blocked, 
  };
};


// Lấy danh bạ của danh sách đen
export const getBlockedContacts = async (): Promise<Contact[]> => {
  const res = await axiosInstance.get("/contacts/blocked");
  return res.data.map((contact: any) => ({    
    ...contact,
    tag: reverseTagMapping[contact.tag] || contact.tag,
    isBlocked: contact.blocked || false,
  }));
};