"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";

interface ApplicationRecord {
  id: string;
  user_id?: string;
  trn_number: string;
  applicant_name: string;
  email: string;
  passport_number: string;
  visa_subclass: string;
  country: string;
  status: string;
  admin_note: string;
  approved_pdf_url?: string | null;
  approved_pdf_name?: string | null;
  form_data: Record<string, any> | null;
  created_at: string;
}

interface DocumentLinkRecord {
  id: string;
  doc_code: string;
  applicant_name: string;
  file_name: string;
  file_url: string;
  created_at: string;
}

interface AccountRequestRecord {
  id: string;
  full_name: string;
  email: string;
  password_hash: string;
  status: string;
  created_at: string;
}

interface SiteLinkRecord {
  id?: string;
  link_key: string;
  url: string;
}

const ADMIN_EMAIL = "ahosanarafat311@gmail.com";

const PAYMENT_RECEIVING_SLOTS = [
  {
    key: "payment_bkash",
    label: "bKash Number (বিকাশ নম্বর)",
    placeholder: "যেমন: 017XXXXXXXX (Personal / Agent)",
  },
  {
    key: "payment_nagad",
    label: "Nagad Number (নগদ নম্বর)",
    placeholder: "যেমন: 018XXXXXXXX (Personal / Merchant)",
  },
  {
    key: "payment_rocket",
    label: "Rocket Number (রকেট নম্বর)",
    placeholder: "যেমন: 019XXXXXXXX-X",
  },
  {
    key: "payment_bank",
    label: "Bank Account Details (ব্যাংক অ্যাকাউন্ট)",
    placeholder: "ব্যাংকের নাম, অ্যাকাউন্ট নম্বর ও শাখা/রাউটিং",
  },
];

const IMAGE_SLOTS = [
  { key: "vfs_logo", label: "VFS Global Logo Image (VFS Global / বিএসএফ গ্লোবাল লোগো)" },
  { key: "login_logo", label: "Login Page Logo Image (Separate Login Logo)" },
  { key: "site_logo", label: "0. Homepage Header Logo Image (Separate Home Logo)" },
  { key: "sub_logo", label: "Below Logo Image (লোগোর নিচের ছবি / sub_logo)" },
  { key: "hero_banner", label: "1. Hero Search Background Banner" },
  { key: "card_1", label: "2. Portfolio Card 1 (Immigration & Citizenship)" },
  { key: "card_2", label: "3. Portfolio Card 2 (Travel & Border)" },
  { key: "card_3", label: "4. Portfolio Card 3 (Social Cohesion)" },
  { key: "card_4", label: "5. Portfolio Card 4 (National Security)" },
  { key: "news_1", label: "6. News & Updates Illustration" },
  { key: "other_web", label: "7. Other Websites Featured Banner" },
  { key: "footer_art", label: "8. Footer Artwork Strip Banner" },
];

const HOMEPAGE_LINK_SLOTS = [
  { key: "sub_logo_link", group: "Branding & Logo", label: "Below Logo Click Link (লোগোর নিচের ছবির লিংক)" },
  { key: "alert_regional_visa", group: "Alert Banner", label: "Regional Visa Information" },
  { key: "alert_skilled_migration", group: "Alert Banner", label: "Skilled Migration & Visa Support" },
  { key: "topic_regional_visa", group: "Popular Topics", label: "Regional Visa & Family Support" },
  { key: "topic_skilled_occupation", group: "Popular Topics", label: "Skilled Occupation List" },
  { key: "topic_travel_refund", group: "Popular Topics", label: "Tourist & Travel Refund Scheme" },
  { key: "portfolio_immigration", group: "Portfolio Functions", label: "Immigration and citizenship" },
  { key: "portfolio_travel", group: "Portfolio Functions", label: "Travel and crossing the border" },
  { key: "portfolio_cohesion", group: "Portfolio Functions", label: "Social cohesion" },
  { key: "portfolio_security", group: "Portfolio Functions", label: "National security" },
  { key: "border_watch", group: "Border Watch & Hotline", label: "Border Watch - make a report" },
  { key: "support_hotline", group: "Border Watch & Hotline", label: "Security & Support Hotline" },
  { key: "news_skillselect_more", group: "News & Updates", label: "SkillSelect — Read more ›" },
  { key: "news_omara_update", group: "News & Updates", label: "OMARA — Migration agents compliance update" },
  { key: "news_biometric_app", group: "News & Updates", label: "Digital Biometric App now available in 52 countries" },
  { key: "other_web_featured", group: "Our Other Websites", label: "National Security & Infrastructure (Featured Card)" },
  { key: "other_web_1", group: "Our Other Websites", label: "National Security" },
  { key: "other_web_2", group: "Our Other Websites", label: "Critical Infrastructure Security Centre" },
  { key: "other_web_3", group: "Our Other Websites", label: "AusCheck Verification" },
  { key: "other_web_4", group: "Our Other Websites", label: "Office of Migration Agents Registration" },
  { key: "other_web_5", group: "Our Other Websites", label: "Protective Security Policy Framework" },
  { key: "other_web_6", group: "Our Other Websites", label: "Hosting Certification Framework" },
  { key: "other_web_7", group: "Our Other Websites", label: "Disaster Assist Portal" },
  { key: "other_web_8", group: "Our Other Websites", label: "Harmony & Community Week" },
  { key: "other_web_9", group: "Our Other Websites", label: "Act Now. Stay Secure" },
  { key: "other_web_10", group: "Our Other Websites", label: "Smart Move Employment" },
  { key: "footer_contact_us", group: "Footer Contact", label: "Contact — Contact us button/link" },
  { key: "service_migration", group: "Portfolio Services", label: "Migration & Visa Services" },
  { key: "service_border", group: "Portfolio Services", label: "Border Force & Customs" },
  { key: "service_security", group: "Portfolio Services", label: "National & Transport Security" },
  { key: "service_cyber", group: "Portfolio Services", label: "Cyber Security & Multicultural Affairs" },
  { key: "what_we_do_who", group: "What We Do", label: "Who we are" },
  { key: "what_we_do_careers", group: "What We Do", label: "Careers" },
  { key: "what_we_do_contact", group: "What We Do", label: "Contact us" },
  { key: "what_we_do_contracts", group: "What We Do", label: "Entity Contracts & Reports" },
  { key: "legal_privacy_statement", group: "Legal Footer", label: "Web privacy statement" },
  { key: "legal_accessibility", group: "Legal Footer", label: "Accessibility of this website" },
  { key: "legal_access_info", group: "Legal Footer", label: "Access to information" },
  { key: "legal_copyright", group: "Legal Footer", label: "Copyright and disclaimer" },
  { key: "legal_privacy", group: "Legal Footer", label: "Privacy" },
];

const isApprovedStatus = (status?: string) => status === "Granted" || status === "Approved";

const isBiometricAppointmentApp = (app: ApplicationRecord): boolean => {
  const fd = app.form_data && typeof app.form_data === "object" ? app.form_data : {};
  const text = [
    app.visa_subclass,
    fd.application_type,
    fd.form_type,
    fd.category,
    fd.title,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  return (
    text.includes("biometric") ||
    text.includes("fingerprint") ||
    text.includes("appointment") ||
    Boolean(fd.biometric_info || fd.appointment_info)
  );
};

const isGeneralApplicationForm = (app: ApplicationRecord): boolean => {
  if (isBiometricAppointmentApp(app)) return false;
  const fd = app.form_data && typeof app.form_data === "object" ? app.form_data : {};
  if (fd.application_type === "VISA_APPLICATION") return false;
  return (
    fd.application_type === "APPLICATION_FORM" ||
    String(fd.application_type || "").toLowerCase().includes("application") ||
    !fd.application_type
  );
};

const isVisaApplicationForm = (app: ApplicationRecord): boolean => {
  if (isBiometricAppointmentApp(app)) return false;
  const fd = app.form_data && typeof app.form_data === "object" ? app.form_data : {};
  return fd.application_type === "VISA_APPLICATION";
};

const extractPaymentSummary = (formData: Record<string, any> | null | undefined) => {
  const fd = formData && typeof formData === "object" ? formData : {};
  const pInfo = fd.payment_info && typeof fd.payment_info === "object" ? fd.payment_info : {};

  const method = pInfo.method || pInfo.payment_method || fd.payment_method || fd.method || "-";
  const paymentNumber =
    pInfo.payment_number ||
    pInfo.sender_number ||
    pInfo.account_number ||
    pInfo.phone ||
    fd.payment_number ||
    fd.sender_number ||
    fd.account_number ||
    "-";
  const transactionId =
    pInfo.transaction_id ||
    pInfo.trx_id ||
    pInfo.reference_id ||
    pInfo.ref_number ||
    fd.transaction_id ||
    fd.trx_id ||
    fd.reference_id ||
    "-";
  const amount = pInfo.amount || fd.payment_amount || fd.amount || "-";

  return { method, paymentNumber, transactionId, amount };
};

const extractImagesFromFormData = (formData: Record<string, any> | null | undefined) => {
  const fd = formData && typeof formData === "object" ? formData : {};
  const docs = fd.documents && typeof fd.documents === "object" ? fd.documents : {};
  const pInfo = fd.personal_info && typeof fd.personal_info === "object" ? fd.personal_info : {};

  const list: Array<{ label: string; src: string }> = [];
  const seen = new Set<string>();

  const pushIfValid = (label: string, val: any) => {
    if (typeof val === "string" && val.trim() && !seen.has(val.trim())) {
      seen.add(val.trim());
      list.push({ label, src: val.trim() });
    }
  };

  pushIfValid("Applicant Photo", docs.photo_file || fd.applicant_photo || pInfo.photo_url);
  pushIfValid("Supporting Document", docs.supporting_doc_file || fd.supporting_doc_url || fd.supporting_doc);
  pushIfValid("Payment Proof", fd.payment_screenshot || fd.payment_proof || docs.payment_proof);

  const scanObj = (obj: Record<string, any>, prefix = "") => {
    Object.entries(obj).forEach(([k, v]) => {
      const label = prefix ? `${prefix} · ${k}` : k;
      if (typeof v === "string") {
        const lower = k.toLowerCase();
        if (
          v.startsWith("data:image") ||
          lower.includes("photo") ||
          lower.includes("image") ||
          lower.includes("img") ||
          lower.includes("screenshot") ||
          lower.includes("proof")
        ) {
          pushIfValid(label.replaceAll("_", " "), v);
        }
      } else if (v && typeof v === "object" && !Array.isArray(v)) {
        scanObj(v, label);
      }
    });
  };

  scanObj(fd);
  return list;
};

export default function AdminControlPanel() {
  const router = useRouter();
  const [lang, setLang] = useState<"en" | "bn">("bn");
  const [unlocked, setUnlocked] = useState(false);

  const [applications, setApplications] = useState<ApplicationRecord[]>([]);
  const [selectedGeneralApp, setSelectedGeneralApp] = useState<ApplicationRecord | null>(null);
  const [showHiddenGeneral, setShowHiddenGeneral] = useState(false);

  const [selectedVisaApp, setSelectedVisaApp] = useState<ApplicationRecord | null>(null);
  const [showHiddenVisa, setShowHiddenVisa] = useState(false);

  const [showHiddenBiometric, setShowHiddenBiometric] = useState(false);

  const [docLinks, setDocLinks] = useState<DocumentLinkRecord[]>([]);
  const [accountRequests, setAccountRequests] = useState<AccountRequestRecord[]>([]);
  const [siteImages, setSiteImages] = useState<Record<string, string>>({});

  const [siteLinkInputs, setSiteLinkInputs] = useState<Record<string, string>>({});
  const [savingLinkKey, setSavingLinkKey] = useState<string | null>(null);
  const [deletingLinkKey, setDeletingLinkKey] = useState<string | null>(null);
  const [linkFilterGroup, setLinkFilterGroup] = useState<string>("ALL");

  const [selectedSlotFiles, setSelectedSlotFiles] = useState<Record<string, File | null>>({});
  const [savingSlotKey, setSavingSlotKey] = useState<string | null>(null);
  const [deletingSlotKey, setDeletingSlotKey] = useState<string | null>(null);

  const [reqStatusEdits, setReqStatusEdits] = useState<Record<string, string>>({});
  const [savingReqId, setSavingReqId] = useState<string | null>(null);
  const [deletingReqId, setDeletingReqId] = useState<string | null>(null);
  const [deletingMemberAppId, setDeletingMemberAppId] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [deletingAppPdfId, setDeletingAppPdfId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("ALL");

  const [edits, setEdits] = useState<Record<string, { status: string; admin_note: string }>>({});
  const [appPdfFiles, setAppPdfFiles] = useState<Record<string, File | null>>({});

  const [customCode, setCustomCode] = useState("");
  const [docHolderName, setDocHolderName] = useState("");
  const [directPdfUrl, setDirectPdfUrl] = useState("");
  const [uploadPdfFile, setUploadPdfFile] = useState<File | null>(null);
  const [uploadingPdf, setUploadingPdf] = useState(false);

  const [docRowEdits, setDocRowEdits] = useState<
    Record<string, { doc_code: string; applicant_name: string; file: File | null }>
  >({});
  const [savingDocRowId, setSavingDocRowId] = useState<string | null>(null);
  const [generatedLinkMsg, setGeneratedLinkMsg] = useState<string | null>(null);

  const fetchSiteLinks = async () => {
    try {
      const { data, error } = await supabase.from("site_links").select("*");
      if (!error && data) {
        const map: Record<string, string> = {};
        data.forEach((row: SiteLinkRecord) => {
          if (row.link_key) {
            map[row.link_key] = row.url || "";
          }
        });
        setSiteLinkInputs(map);
      }
    } catch {
      // ignore if table missing
    }
  };

  const fetchAccountRequests = async () => {
    const { data, error } = await supabase
      .from("account_requests")
      .select("*")
      .order("created_at", { ascending: false });
    if (!error && data) {
      setAccountRequests(data);
      const statusMap: Record<string, string> = {};
      data.forEach((item: AccountRequestRecord) => {
        statusMap[item.id] = item.status || "Pending";
      });
      setReqStatusEdits(statusMap);
    }
  };

  const fetchSiteImages = async () => {
    const { data, error } = await supabase.from("site_images").select("*");
    if (!error && data) {
      const map: Record<string, string> = {};
      data.forEach((row: any) => {
        if (row.slot_key && row.image_url) {
          map[row.slot_key] = row.image_url;
        }
      });
      setSiteImages(map);
    }
  };

  const fetchAllApplications = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("visa_applications")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && data) {
      setApplications(data);
      const initialEdits: Record<string, { status: string; admin_note: string }> = {};
      data.forEach((item: ApplicationRecord) => {
        initialEdits[item.id] = {
          status: item.status || "Submitted",
          admin_note: item.admin_note || "",
        };
      });
      setEdits(initialEdits);

      const genList = data.filter((item: ApplicationRecord) => isGeneralApplicationForm(item));
      if (genList.length > 0) {
        setSelectedGeneralApp((prev) => {
          if (!prev) return genList[0];
          return genList.find((g: ApplicationRecord) => g.id === prev.id) || genList[0];
        });
      } else {
        setSelectedGeneralApp(null);
      }

      const visaList = data.filter((item: ApplicationRecord) => isVisaApplicationForm(item));
      if (visaList.length > 0) {
        setSelectedVisaApp((prev) => {
          if (!prev) return visaList[0];
          return visaList.find((v: ApplicationRecord) => v.id === prev.id) || visaList[0];
        });
      } else {
        setSelectedVisaApp(null);
      }
    }
    setLoading(false);
  };

  const fetchDocLinks = async () => {
    const { data, error } = await supabase
      .from("document_links")
      .select("*")
      .order("created_at", { ascending: false });
    if (!error && data) {
      setDocLinks(data);
      const rowMap: Record<string, { doc_code: string; applicant_name: string; file: File | null }> = {};
      data.forEach((item: DocumentLinkRecord) => {
        rowMap[item.id] = {
          doc_code: item.doc_code || "",
          applicant_name: item.applicant_name || "",
          file: null,
        };
      });
      setDocRowEdits(rowMap);
    }
  };

  useEffect(() => {
    const isAdmin = localStorage.getItem("royal_admin_unlocked");
    if (isAdmin === "true") {
      setUnlocked(true);
      void fetchAllApplications();
      void fetchDocLinks();
      void fetchSiteImages();
      void fetchSiteLinks();
      void fetchAccountRequests();
    } else {
      router.replace("/");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  const handleAdminLogout = () => {
    localStorage.removeItem("royal_admin_unlocked");
    setUnlocked(false);
    router.push("/");
  };

  const handleSaveSiteLink = async (linkKey: string) => {
    const rawUrl = (siteLinkInputs[linkKey] || "").trim();
    if (!rawUrl) {
      alert(lang === "en" ? "Please enter a link URL first." : "আগে একটি লিংক (URL) লিখুন।");
      return;
    }

    const formattedUrl =
      rawUrl.startsWith("http://") || rawUrl.startsWith("https://") || rawUrl.startsWith("/")
        ? rawUrl
        : `https://${rawUrl}`;

    setSavingLinkKey(linkKey);
    try {
      const { error } = await supabase
        .from("site_links")
        .upsert(
          [
            {
              link_key: linkKey,
              url: formattedUrl,
              updated_at: new Date().toISOString(),
            },
          ],
          { onConflict: "link_key" }
        );

      if (error) throw error;

      setSiteLinkInputs((prev) => ({ ...prev, [linkKey]: formattedUrl }));
      alert(
        lang === "en"
          ? `Link saved for "${linkKey}"!`
          : `"${linkKey}" অপশনের লিংক সফলভাবে সেভ হয়েছে!`
      );
    } catch (err: any) {
      alert(err.message || "Error saving link. Make sure the site_links table exists.");
    } finally {
      setSavingLinkKey(null);
    }
  };

  const handleSavePaymentReceivingValue = async (slotKey: string) => {
    const cleanVal = (siteLinkInputs[slotKey] || "").trim();
    if (!cleanVal) {
      alert(
        lang === "en"
          ? "Please enter a payment number or bank details first."
          : "আগে পেমেন্ট নম্বর বা ব্যাংক তথ্য লিখুন।"
      );
      return;
    }

    setSavingLinkKey(slotKey);
    try {
      const { error } = await supabase
        .from("site_links")
        .upsert(
          [
            {
              link_key: slotKey,
              url: cleanVal,
              updated_at: new Date().toISOString(),
            },
          ],
          { onConflict: "link_key" }
        );

      if (error) throw error;

      setSiteLinkInputs((prev) => ({ ...prev, [slotKey]: cleanVal }));
      await fetchSiteLinks();
      alert(
        lang === "en"
          ? "Payment receiving info saved!"
          : "পেমেন্ট রিসিভিং তথ্য সফলভাবে সেভ হয়েছে!"
      );
    } catch (err: any) {
      alert(err.message || "Error saving payment receiving details.");
    } finally {
      setSavingLinkKey(null);
    }
  };

  const handleDeleteSiteLink = async (linkKey: string) => {
    if (
      !confirm(
        lang === "en"
          ? `Remove saved entry for "${linkKey}"?`
          : `"${linkKey}" অপশনের সেভ করা তথ্য মুছে ফেলবেন?`
      )
    ) {
      return;
    }

    setDeletingLinkKey(linkKey);
    try {
      const { error } = await supabase.from("site_links").delete().eq("link_key", linkKey);
      if (error) throw error;

      setSiteLinkInputs((prev) => ({ ...prev, [linkKey]: "" }));
      await fetchSiteLinks();
      alert(lang === "en" ? "Removed successfully!" : "সফলভাবে মুছে ফেলা হয়েছে!");
    } catch (err: any) {
      alert(err.message || "Error removing entry.");
    } finally {
      setDeletingLinkKey(null);
    }
  };

  const handleSaveAccountRequest = async (reqItem: AccountRequestRecord) => {
    const nextStatus = reqStatusEdits[reqItem.id] || reqItem.status || "Pending";
    setSavingReqId(reqItem.id);
    try {
      if (nextStatus === "Approved") {
        const { error: authErr } = await supabase.auth.signUp({
          email: reqItem.email,
          password: reqItem.password_hash,
          options: {
            data: { full_name: reqItem.full_name },
          },
        });
        if (authErr && !authErr.message.toLowerCase().includes("already registered")) {
          throw authErr;
        }
      }

      const { error: dbErr } = await supabase
        .from("account_requests")
        .update({ status: nextStatus })
        .eq("id", reqItem.id);

      if (dbErr) throw dbErr;

      await fetchAccountRequests();
      alert(
        lang === "en"
          ? `Saved "${nextStatus}" for ${reqItem.email}!`
          : `${reqItem.email} এর স্ট্যাটাস "${nextStatus}" হিসেবে সেভ হয়েছে!`
      );
    } catch (err: any) {
      alert(err.message || "Error saving account request.");
    } finally {
      setSavingReqId(null);
    }
  };

  const handleDeleteAccountRequest = async (reqItem: AccountRequestRecord) => {
    if (
      !confirm(
        lang === "en"
          ? `Delete account request for ${reqItem.email}?`
          : `${reqItem.email}-এর অ্যাকাউন্ট রিকোয়েস্ট ডিলিট করবেন?`
      )
    ) {
      return;
    }

    setDeletingReqId(reqItem.id);
    try {
      const { error } = await supabase
        .from("account_requests")
        .delete()
        .eq("id", reqItem.id);
      if (error) throw error;
      await fetchAccountRequests();
      alert(lang === "en" ? "Account request deleted!" : "অ্যাকাউন্ট রিকোয়েস্ট ডিলিট করা হয়েছে!");
    } catch (err: any) {
      alert(err.message || "Error deleting request.");
    } finally {
      setDeletingReqId(null);
    }
  };

  const handleDeleteMemberAccount = async (app: ApplicationRecord) => {
    if (
      !confirm(
        lang === "en"
          ? `Delete member account record for ${app.applicant_name} (${app.email})?`
          : `${app.applicant_name} (${app.email})-এর সদস্য অ্যাকাউন্ট ও আবেদন রেকর্ড ডিলিট করবেন?`
      )
    ) {
      return;
    }

    setDeletingMemberAppId(app.id);
    try {
      const { error } = await supabase
        .from("visa_applications")
        .delete()
        .eq("id", app.id);
      if (error) throw error;

      if (app.email) {
        await supabase
          .from("account_requests")
          .delete()
          .eq("email", app.email.trim().toLowerCase());
      }

      if (selectedGeneralApp?.id === app.id) setSelectedGeneralApp(null);
      if (selectedVisaApp?.id === app.id) setSelectedVisaApp(null);

      await Promise.all([fetchAllApplications(), fetchAccountRequests()]);
      alert(lang === "en" ? "Member account deleted!" : "সদস্যের অ্যাকাউন্ট ডিলিট করা হয়েছে!");
    } catch (err: any) {
      alert(err.message || "Error deleting member account.");
    } finally {
      setDeletingMemberAppId(null);
    }
  };

  const handleSaveHomepageImage = async (slotKey: string) => {
    const file = selectedSlotFiles[slotKey];
    if (!file) {
      alert(lang === "en" ? "Please choose an image first." : "আগে একটি ছবি সিলেক্ট করুন।");
      return;
    }

    setSavingSlotKey(slotKey);
    try {
      const ext = file.name.split(".").pop() || "jpg";
      const filePath = `site_${slotKey}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from("documents")
        .upload(filePath, file, {
          contentType: file.type || "image/jpeg",
          cacheControl: "0",
          upsert: true,
        });

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage.from("documents").getPublicUrl(filePath);
      const publicUrl = urlData.publicUrl;

      const { error: dbError } = await supabase.from("site_images").upsert(
        [
          {
            slot_key: slotKey,
            image_url: publicUrl,
            updated_at: new Date().toISOString(),
          },
        ],
        { onConflict: "slot_key" }
      );

      if (dbError) throw dbError;

      setSelectedSlotFiles((prev) => ({ ...prev, [slotKey]: null }));
      setSiteImages((prev) => ({ ...prev, [slotKey]: publicUrl }));
      await fetchSiteImages();
      alert(lang === "en" ? "Image saved successfully!" : "ছবিটি সফলভাবে সেভ ও আপডেট হয়েছে!");
    } catch (err: any) {
      alert(err.message || "Error saving image.");
    } finally {
      setSavingSlotKey(null);
    }
  };

  const handleDeleteHomepageImage = async (slotKey: string) => {
    if (
      !confirm(
        lang === "en"
          ? `Remove image for "${slotKey}"?`
          : `"${slotKey}" স্লটের ছবিটি মুছে ফেলবেন?`
      )
    ) {
      return;
    }

    setDeletingSlotKey(slotKey);
    try {
      const currentUrl = siteImages[slotKey];
      if (currentUrl && currentUrl.includes("/documents/")) {
        const extractedPath = currentUrl.split("/documents/")[1]?.split("?")[0];
        if (extractedPath) {
          await supabase.storage
            .from("documents")
            .remove([decodeURIComponent(extractedPath)])
            .catch(() => null);
        }
      }

      const { error } = await supabase.from("site_images").delete().eq("slot_key", slotKey);
      if (error) throw error;

      setSelectedSlotFiles((prev) => ({ ...prev, [slotKey]: null }));
      setSiteImages((prev) => {
        const next = { ...prev };
        delete next[slotKey];
        return next;
      });
      await fetchSiteImages();
      alert(lang === "en" ? "Image removed!" : "ছবিটি মুছে ফেলা হয়েছে! এখন নতুন ছবি দিতে পারবেন।");
    } catch (err: any) {
      alert(err.message || "Error removing image.");
    } finally {
      setDeletingSlotKey(null);
    }
  };

  const handleAddPdfToCode = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = customCode.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
    const rawUrl = directPdfUrl.trim();

    if (!cleanCode) {
      alert(lang === "en" ? "Please enter a document code." : "অনুগ্রহ করে একটি ডকুমেন্ট কোড দিন।");
      return;
    }
    if (!uploadPdfFile && !rawUrl) {
      alert(
        lang === "en"
          ? "Please select a PDF file or enter a direct PDF URL."
          : "অনুগ্রহ করে একটি PDF ফাইল সিলেক্ট করুন অথবা সরাসরি PDF লিংক (URL) দিন।"
      );
      return;
    }

    setUploadingPdf(true);
    setGeneratedLinkMsg(null);
    try {
      let finalFileName = `${cleanCode}.pdf`;
      let finalFileUrl = "";

      if (uploadPdfFile) {
        const storagePath = `doc_${cleanCode}_${Date.now()}.pdf`;
        const { error: uploadError } = await supabase.storage
          .from("documents")
          .upload(storagePath, uploadPdfFile, {
            contentType: "application/pdf",
            cacheControl: "0",
            upsert: true,
          });

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage.from("documents").getPublicUrl(storagePath);
        finalFileName = uploadPdfFile.name || `${cleanCode}.pdf`;
        finalFileUrl = urlData.publicUrl;
      } else if (rawUrl) {
        const formattedUrl =
          rawUrl.startsWith("http://") || rawUrl.startsWith("https://") || rawUrl.startsWith("/")
            ? rawUrl
            : `https://${rawUrl}`;
        const urlTail = formattedUrl.split("/").pop()?.split("?")[0];
        finalFileName = urlTail || `${cleanCode}.pdf`;
        finalFileUrl = formattedUrl;
      }

      const { error: dbError } = await supabase.from("document_links").insert([
        {
          doc_code: cleanCode,
          applicant_name: docHolderName.trim().toUpperCase() || "APPLICANT",
          file_name: finalFileName,
          file_url: finalFileUrl,
        },
      ]);

      if (dbError) throw dbError;

      const origin = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
      setGeneratedLinkMsg(`${origin}/doc/${cleanCode}`);
      setCustomCode("");
      setDocHolderName("");
      setUploadPdfFile(null);
      setDirectPdfUrl("");
      await fetchDocLinks();
      alert(
        lang === "en"
          ? `Link created under code "${cleanCode}"!`
          : `"${cleanCode}" কোডের অধীনে লিংক সফলভাবে তৈরি হয়েছে!`
      );
    } catch (err: any) {
      alert(err.message || "Error creating PDF link.");
    } finally {
      setUploadingPdf(false);
    }
  };

  const handleSaveDocRow = async (item: DocumentLinkRecord) => {
    const currentRow = docRowEdits[item.id] || {
      doc_code: item.doc_code,
      applicant_name: item.applicant_name,
      file: null,
    };
    const cleanCode = currentRow.doc_code.replace(/[^a-zA-Z0-9]/g, "").toUpperCase() || item.doc_code;
    const cleanName = currentRow.applicant_name.trim().toUpperCase() || "APPLICANT";

    setSavingDocRowId(item.id);
    try {
      let nextFileName = item.file_name;
      let nextFileUrl = item.file_url;

      if (currentRow.file) {
        const storagePath = `doc_${cleanCode}_saved_${Date.now()}.pdf`;
        const { error: uploadError } = await supabase.storage
          .from("documents")
          .upload(storagePath, currentRow.file, {
            contentType: "application/pdf",
            cacheControl: "0",
            upsert: true,
          });

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage.from("documents").getPublicUrl(storagePath);
        nextFileName = currentRow.file.name || `${cleanCode}.pdf`;
        nextFileUrl = urlData.publicUrl;
      }

      const { error: dbError } = await supabase
        .from("document_links")
        .update({
          doc_code: cleanCode,
          applicant_name: cleanName,
          file_name: nextFileName,
          file_url: nextFileUrl,
        })
        .eq("id", item.id);

      if (dbError) throw dbError;

      await fetchDocLinks();
      alert(lang === "en" ? "Document changes saved!" : "ডকুমেন্টের তথ্য সফলভাবে সেভ হয়েছে!");
    } catch (err: any) {
      alert(err.message || "Error saving document changes.");
    } finally {
      setSavingDocRowId(null);
    }
  };

  const handleDeleteSinglePdf = async (id: string) => {
    if (!confirm(lang === "en" ? "Delete this PDF file?" : "এই PDF ফাইলটি ডিলিট করবেন?")) return;
    const { error } = await supabase.from("document_links").delete().eq("id", id);
    if (error) {
      alert(error.message || "Error deleting PDF link.");
      return;
    }
    await fetchDocLinks();
  };

  const handleApproveAndSendCustomPdf = async (app: ApplicationRecord) => {
    const currentEdit = edits[app.id] || { status: app.status, admin_note: app.admin_note };
    const chosenPdf = appPdfFiles[app.id];
    const isApprovedDecision = isApprovedStatus(currentEdit.status);

    if (
      isApprovedDecision &&
      !chosenPdf &&
      !app.approved_pdf_url &&
      !isBiometricAppointmentApp(app) &&
      !isVisaApplicationForm(app)
    ) {
      alert(
        lang === "en"
          ? "Please select and upload the PDF file you prepared before approving!"
          : "অ্যাপ্রুভ করার আগে অনুগ্রহ করে আপনার তৈরি করা PDF ফাইলটি আপলোড করুন!"
      );
      return;
    }

    setSavingId(app.id);
    try {
      let finalPdfUrl = app.approved_pdf_url || "";
      let finalPdfName = app.approved_pdf_name || "";

      if (chosenPdf) {
        const storagePath = `member_pdf_${app.trn_number}_${Date.now()}.pdf`;
        const { error: upErr } = await supabase.storage
          .from("documents")
          .upload(storagePath, chosenPdf, {
            contentType: "application/pdf",
            cacheControl: "0",
            upsert: true,
          });

        if (upErr) throw upErr;

        const { data: urlData } = supabase.storage.from("documents").getPublicUrl(storagePath);
        finalPdfUrl = urlData.publicUrl;
        finalPdfName = chosenPdf.name;
      }

      const { error } = await supabase
        .from("visa_applications")
        .update({
          status: currentEdit.status,
          admin_note: currentEdit.admin_note,
          approved_pdf_url: finalPdfUrl || null,
          approved_pdf_name: finalPdfName || null,
        })
        .eq("id", app.id);

      if (error) throw error;

      setAppPdfFiles((prev) => ({ ...prev, [app.id]: null }));
      await fetchAllApplications();
      alert(
        lang === "en"
          ? `Saved! Status is now "${currentEdit.status}".`
          : `সেভ হয়েছে! স্ট্যাটাস এখন "${currentEdit.status}"।`
      );
    } catch (err: any) {
      alert(err.message || "Error saving application.");
    } finally {
      setSavingId(null);
    }
  };

  const handleRejectApplication = async (app: ApplicationRecord) => {
    setSavingId(app.id);
    try {
      const { error } = await supabase
        .from("visa_applications")
        .update({ status: "Rejected" })
        .eq("id", app.id);

      if (error) throw error;

      await fetchAllApplications();
      alert(lang === "en" ? "Application rejected!" : "আবেদনটি রিজেক্ট করা হয়েছে!");
    } catch (err: any) {
      alert(err.message || "Error rejecting application.");
    } finally {
      setSavingId(null);
    }
  };

  const handleDeleteMemberPdf = async (app: ApplicationRecord) => {
    if (
      !confirm(
        lang === "en"
          ? `Remove sent PDF (${app.approved_pdf_name || "PDF"}) for ${app.applicant_name}?`
          : `${app.applicant_name}-এর পাঠানো PDF (${app.approved_pdf_name || "PDF"}) ডিলিট করবেন?`
      )
    ) {
      return;
    }

    setDeletingAppPdfId(app.id);
    try {
      if (app.approved_pdf_url && app.approved_pdf_url.includes("/documents/")) {
        const extractedPath = app.approved_pdf_url.split("/documents/")[1]?.split("?")[0];
        if (extractedPath) {
          await supabase.storage
            .from("documents")
            .remove([decodeURIComponent(extractedPath)])
            .catch(() => null);
        }
      }

      const { error } = await supabase
        .from("visa_applications")
        .update({
          approved_pdf_url: null,
          approved_pdf_name: null,
        })
        .eq("id", app.id);

      if (error) throw error;

      setAppPdfFiles((prev) => ({ ...prev, [app.id]: null }));
      await fetchAllApplications();
      alert(lang === "en" ? "Sent PDF deleted!" : "পাঠানো PDF ফাইলটি ডিলিট করা হয়েছে!");
    } catch (err: any) {
      alert(err.message || "Error deleting PDF.");
    } finally {
      setDeletingAppPdfId(null);
    }
  };

  const allGeneralApps = applications.filter((app) => isGeneralApplicationForm(app));
  const activeGeneralApps = allGeneralApps.filter((app) => !isApprovedStatus(app.status));
  const hiddenGeneralApps = allGeneralApps.filter((app) => isApprovedStatus(app.status));
  const visibleGeneralApps = showHiddenGeneral ? allGeneralApps : activeGeneralApps;

  const allVisaApps = applications.filter((app) => isVisaApplicationForm(app));
  const activeVisaApps = allVisaApps.filter((app) => !isApprovedStatus(app.status));
  const hiddenVisaApps = allVisaApps.filter((app) => isApprovedStatus(app.status));
  const visibleVisaApps = showHiddenVisa ? allVisaApps : activeVisaApps;

  const allBiometricApps = applications.filter((app) => isBiometricAppointmentApp(app));
  const activeBiometricApps = allBiometricApps.filter((app) => !isApprovedStatus(app.status));
  const hiddenBiometricApps = allBiometricApps.filter((app) => isApprovedStatus(app.status));

  const filteredApplications = applications.filter((app) => {
    const matchesSearch =
      app.trn_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.applicant_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.passport_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.email?.toLowerCase().includes(searchTerm.toLowerCase());

    if (!matchesSearch) return false;
    if (filterStatus === "PENDING") return !isApprovedStatus(app.status) && app.status !== "Refused";
    if (filterStatus === "APPROVED") return isApprovedStatus(app.status);
    if (filterStatus === "REFUSED") return app.status === "Refused";
    return true;
  });

  const linkGroups = ["ALL", ...Array.from(new Set(HOMEPAGE_LINK_SLOTS.map((s) => s.group)))];
  const visibleLinkSlots =
    linkFilterGroup === "ALL"
      ? HOMEPAGE_LINK_SLOTS
      : HOMEPAGE_LINK_SLOTS.filter((s) => s.group === linkFilterGroup);

  const renderDataPairs = (obj: Record<string, any> | undefined | null) => {
    if (!obj || typeof obj !== "object") {
      return <div style={{ fontSize: "12px", color: "#64748b", marginTop: "6px" }}>No data available.</div>;
    }

    const flattenEntries = (input: Record<string, any>, prefix = ""): Array<[string, any]> => {
      const entries: Array<[string, any]> = [];
      Object.entries(input).forEach(([key, val]) => {
        const label = prefix ? `${prefix} · ${key}` : key;
        if (val && typeof val === "object" && !Array.isArray(val)) {
          entries.push(...flattenEntries(val, label));
        } else {
          entries.push([label, val]);
        }
      });
      return entries;
    };

    const pairs = flattenEntries(obj);

    return (
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
          gap: "8px 12px",
          marginTop: "8px",
        }}
      >
        {pairs.map(([key, val]) => (
          <div
            key={key}
            style={{
              backgroundColor: "#f8fafc",
              border: "1px solid #e2e8f0",
              padding: "6px 10px",
              borderRadius: "3px",
            }}
          >
            <div style={{ fontSize: "10.5px", color: "#64748b", fontWeight: "bold", textTransform: "uppercase" }}>
              {key.replaceAll("_", " ")}
            </div>
            <div style={{ fontSize: "12px", color: "#0f172a", fontWeight: "bold", marginTop: "2px", wordBreak: "break-word" }}>
              {val === null || val === undefined || val === "" ? "-" : String(val)}
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderPaymentVerificationBox = (formData: Record<string, any> | null | undefined) => {
    const payment = extractPaymentSummary(formData);
    return (
      <div
        style={{
          backgroundColor: "#fffbeb",
          border: "1px solid #f59e0b",
          padding: "10px 12px",
          marginBottom: "12px",
        }}
      >
        <div style={{ fontWeight: "bold", fontSize: "12.5px", color: "#92400e", marginBottom: "6px" }}>
          {lang === "en"
            ? "Payment Verification Details (Verify before Approval)"
            : "পেমেন্ট যাচাইয়ের তথ্য (অ্যাপ্রুভ করার আগে মিলিয়ে নিন)"}
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
            gap: "8px",
            fontSize: "12px",
          }}
        >
          <div>
            <strong>{lang === "en" ? "Payment Method:" : "পেমেন্ট মাধ্যম:"}</strong>{" "}
            <span>{payment.method}</span>
          </div>
          <div>
            <strong>{lang === "en" ? "Payment Number:" : "পেমেন্ট নম্বর:"}</strong>{" "}
            <span style={{ fontFamily: "monospace", fontWeight: "bold", color: "#0b2d52" }}>
              {payment.paymentNumber}
            </span>
          </div>
          <div>
            <strong>{lang === "en" ? "Transaction / Ref ID:" : "Transaction / Ref ID:"}</strong>{" "}
            <span style={{ fontFamily: "monospace", fontWeight: "bold", color: "#137333" }}>
              {payment.transactionId}
            </span>
          </div>
          <div>
            <strong>{lang === "en" ? "Amount:" : "পরিমাণ:"}</strong> <span>{payment.amount}</span>
          </div>
        </div>
      </div>
    );
  };

  const renderDetailReviewPanel = (
    item: ApplicationRecord,
    titlePrefix: string
  ) => {
    const editRow = edits[item.id] || { status: item.status, admin_note: item.admin_note };
    const chosenPdf = appPdfFiles[item.id];
    const pInfo = item.form_data?.personal_info || {};
    const imagesList = extractImagesFromFormData(item.form_data);

    return (
      <div style={{ border: "1px solid #cbd5e1", padding: "14px", backgroundColor: "#ffffff" }}>
        <div style={{ borderBottom: "1px solid #cbd5e1", paddingBottom: "10px", marginBottom: "12px" }}>
          <div style={{ fontSize: "15px", fontWeight: "bold", color: "#0b2d52" }}>
            {titlePrefix}: {item.applicant_name} ({item.trn_number})
          </div>
          <div style={{ fontSize: "12px", color: "#334155", marginTop: "3px" }}>
            <strong>Email:</strong> {item.email} • <strong>Passport:</strong> {item.passport_number} •{" "}
            <strong>Status:</strong> {item.status}
          </div>
        </div>

        {renderPaymentVerificationBox(item.form_data)}

        <div
          style={{
            backgroundColor: "#f8fafc",
            border: "1px solid #cbd5e1",
            padding: "10px 12px",
            marginBottom: "12px",
          }}
        >
          <div style={{ fontWeight: "bold", fontSize: "12.5px", color: "#0b2d52", marginBottom: "6px" }}>
            {lang === "en" ? "Applicant Name & Address" : "আবেদনকারীর নাম ও ঠিকানা"}
          </div>
          <div style={{ fontSize: "12px", lineHeight: 1.6 }}>
            <div>
              <strong>Full Name:</strong> {pInfo.full_name || item.applicant_name}
            </div>
            <div>
              <strong>Phone:</strong> {pInfo.phone || item.form_data?.phone || "-"}
            </div>
            <div>
              <strong>Present Address:</strong> {pInfo.present_address || item.form_data?.present_address || "-"}
            </div>
            <div>
              <strong>Permanent Address:</strong> {pInfo.permanent_address || item.form_data?.permanent_address || "-"}
            </div>
          </div>
        </div>

        <div style={{ border: "1px solid #cbd5e1", padding: "10px 12px", marginBottom: "12px" }}>
          <div style={{ fontWeight: "bold", fontSize: "12.5px", color: "#0b2d52", marginBottom: "8px" }}>
            {lang === "en" ? "Submitted Photos" : "জমা দেওয়া ছবিগুলো"}
          </div>
          {imagesList.length === 0 ? (
            <div style={{ fontSize: "12px", color: "#64748b" }}>
              {lang === "en" ? "No photos submitted." : "কোনো ছবি জমা দেওয়া হয়নি।"}
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: "10px" }}>
              {imagesList.map((img, idx) => (
                <div
                  key={`${img.label}-${idx}`}
                  style={{
                    border: "1px solid #cbd5e1",
                    padding: "6px",
                    textAlign: "center",
                    backgroundColor: "#f8fafc",
                  }}
                >
                  <div style={{ fontSize: "11px", fontWeight: "bold", marginBottom: "4px" }}>{img.label}</div>
                  <img
                    src={img.src}
                    alt={img.label}
                    style={{ width: "100%", height: "145px", objectFit: "cover", border: "1px solid #94a3b8" }}
                  />
                  <a href={img.src} target="_blank" rel="noreferrer" style={{ fontSize: "11px" }}>
                    Open Full Size
                  </a>
                </div>
              ))}
            </div>
          )}
        </div>

        <div
          style={{
            backgroundColor: "#f0fdf4",
            border: "1.5px solid #16a34a",
            padding: "12px",
            marginBottom: "12px",
          }}
        >
          <div style={{ fontWeight: "bold", fontSize: "13px", color: "#14532d", marginBottom: "8px" }}>
            {lang === "en"
              ? "Approval & PDF Action (Approved items hide automatically)"
              : "অ্যাপ্রুভাল ও PDF পাঠান (অ্যাপ্রুভ করলে এটি লুকিয়ে যাবে)"}
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
              gap: "10px",
              marginBottom: "8px",
            }}
          >
            <div>
              <label style={{ display: "block", fontSize: "11.5px", fontWeight: "bold", marginBottom: "3px" }}>
                Status
              </label>
              <select
                value={editRow.status}
                onChange={(e) =>
                  setEdits({
                    ...edits,
                    [item.id]: { ...editRow, status: e.target.value },
                  })
                }
                style={{
                  width: "100%",
                  height: "30px",
                  padding: "2px 6px",
                  fontWeight: "bold",
                  backgroundColor: "#ffffff",
                }}
              >
                <option value="Submitted">Submitted</option>
                <option value="Approved">Approved</option>
                <option value="Granted">Granted (Approve)</option>
                <option value="Refused">Refused</option>
              </select>
            </div>

            <div>
              <label style={{ display: "block", fontSize: "11.5px", fontWeight: "bold", marginBottom: "3px" }}>
                {lang === "en" ? "Select PDF" : "PDF ফাইল সিলেক্ট করুন"}
              </label>
              <input
                type="file"
                accept=".pdf,application/pdf"
                onChange={(e) => {
                  setAppPdfFiles({
                    ...appPdfFiles,
                    [item.id]: e.target.files?.[0] || null,
                  });
                }}
                style={{ fontSize: "11px", width: "100%" }}
              />
              {chosenPdf && (
                <div style={{ fontSize: "11px", color: "#005ea5", fontWeight: "bold", marginTop: "2px" }}>
                  Selected: {chosenPdf.name}
                </div>
              )}
            </div>
          </div>

          <div style={{ marginBottom: "10px" }}>
            <label style={{ display: "block", fontSize: "11.5px", fontWeight: "bold", marginBottom: "3px" }}>
              {lang === "en" ? "Admin Note" : "অ্যাডমিন নোট"}
            </label>
            <input
              type="text"
              value={editRow.admin_note}
              onChange={(e) =>
                setEdits({
                  ...edits,
                  [item.id]: { ...editRow, admin_note: e.target.value },
                })
              }
              placeholder={lang === "en" ? "Write note..." : "নোট লিখুন..."}
              style={{ width: "100%", height: "28px", padding: "2px 8px", backgroundColor: "#ffffff" }}
            />
          </div>

          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
            <button
              type="button"
              onClick={() => handleApproveAndSendCustomPdf(item)}
              disabled={savingId === item.id}
              style={{
                backgroundColor: "#137333",
                color: "#ffffff",
                border: "none",
                padding: "6px 14px",
                fontWeight: "bold",
                cursor: "pointer",
                fontSize: "12px",
              }}
            >
              {savingId === item.id
                ? lang === "en"
                  ? "Saving..."
                  : "সেভ হচ্ছে..."
                : lang === "en"
                ? "Save & Approve"
                : "সেভ ও অ্যাপ্রুভ"}
            </button>

            {item.approved_pdf_url && (
              <a
                href={item.approved_pdf_url}
                target="_blank"
                rel="noreferrer"
                style={{
                  backgroundColor: "#005ea5",
                  color: "#ffffff",
                  textDecoration: "none",
                  padding: "6px 12px",
                  fontWeight: "bold",
                  fontSize: "11.5px",
                }}
              >
                {`PDF: ${item.approved_pdf_name || "View PDF"}`}
              </a>
            )}

            {item.approved_pdf_url && (
              <button
                type="button"
                onClick={() => handleDeleteMemberPdf(item)}
                disabled={deletingAppPdfId === item.id}
                style={{
                  backgroundColor: "#dc2626",
                  color: "#ffffff",
                  border: "none",
                  padding: "6px 10px",
                  fontWeight: "bold",
                  cursor: "pointer",
                  fontSize: "11.5px",
                }}
              >
                {lang === "en" ? "Delete PDF" : "PDF ডিলিট"}
              </button>
            )}
          </div>
        </div>

        <div style={{ border: "1px solid #e2e8f0", padding: "8px 10px" }}>
          <strong style={{ fontSize: "12px", color: "#0b2d52" }}>
            {lang === "en" ? "Verification & All Form Details" : "যাচাইকরণের সকল তথ্য"}
          </strong>
          {renderDataPairs(item.form_data)}
        </div>
      </div>
    );
  };

  const renderPhotosOnlyReviewPanel = (
    item: ApplicationRecord,
    titlePrefix: string
  ) => {
    const imagesList = extractImagesFromFormData(item.form_data);

    return (
      <div style={{ border: "1px solid #cbd5e1", padding: "14px", backgroundColor: "#ffffff" }}>
        <div
          style={{
            borderBottom: "1px solid #cbd5e1",
            paddingBottom: "10px",
            marginBottom: "12px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "8px",
          }}
        >
          <div>
            <div style={{ fontSize: "15px", fontWeight: "bold", color: "#0b2d52" }}>
              {titlePrefix}: {item.applicant_name}
            </div>
            <div style={{ fontSize: "12px", color: "#475569", marginTop: "2px" }}>
              Status: <strong>{item.status}</strong>
            </div>
          </div>

          <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
            <button
              type="button"
              onClick={() => {
                setEdits((prev) => ({
                  ...prev,
                  [item.id]: {
                    status: "Approved",
                    admin_note: prev[item.id]?.admin_note || item.admin_note || "",
                  },
                }));
                void handleApproveAndSendCustomPdf({
                  ...item,
                  status: "Approved",
                });
              }}
              disabled={savingId === item.id}
              style={{
                backgroundColor: "#137333",
                color: "#ffffff",
                border: "none",
                padding: "6px 14px",
                fontWeight: "bold",
                cursor: "pointer",
                fontSize: "12px",
              }}
            >
              {savingId === item.id ? "..." : "Approve"}
            </button>

            <button
              type="button"
              onClick={() => handleRejectApplication(item)}
              disabled={savingId === item.id}
              style={{
                backgroundColor: "#dc2626",
                color: "#ffffff",
                border: "none",
                padding: "6px 14px",
                fontWeight: "bold",
                cursor: "pointer",
                fontSize: "12px",
              }}
            >
              {savingId === item.id ? "..." : "Reject"}
            </button>
          </div>
        </div>

        {imagesList.length === 0 ? (
          <div style={{ fontSize: "12.5px", color: "#64748b", padding: "12px 0" }}>
            {lang === "en" ? "No photos submitted." : "কোনো ছবি জমা দেওয়া হয়নি।"}
          </div>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
              gap: "12px",
            }}
          >
            {imagesList.map((img, idx) => (
              <div
                key={`${img.label}-${idx}`}
                style={{
                  border: "1px solid #cbd5e1",
                  padding: "8px",
                  textAlign: "center",
                  backgroundColor: "#f8fafc",
                }}
              >
                <div style={{ fontSize: "11.5px", fontWeight: "bold", marginBottom: "6px", color: "#0b2d52" }}>
                  {img.label}
                </div>
                <img
                  src={img.src}
                  alt={img.label}
                  style={{
                    width: "100%",
                    height: "170px",
                    objectFit: "cover",
                    border: "1px solid #94a3b8",
                  }}
                />
                <div style={{ marginTop: "6px" }}>
                  <a href={img.src} target="_blank" rel="noreferrer" style={{ fontSize: "11.5px", fontWeight: "bold" }}>
                    Open Full Size
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  if (!unlocked) return null;

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#e6eaef",
        fontFamily: "Arial, Helvetica, sans-serif",
        fontSize: "12.5px",
        color: "#222222",
      }}
    >
      <header
        style={{
          backgroundColor: "#0b2d52",
          color: "#ffffff",
          padding: "12px 24px",
          borderBottom: "3px solid #1b365d",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "12px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          {siteImages["vfs_logo"] && (
            <img
              src={siteImages["vfs_logo"]}
              alt="VFS Global Logo"
              style={{
                height: "38px",
                width: "auto",
                objectFit: "contain",
                backgroundColor: "#ffffff",
                padding: "3px 6px",
                borderRadius: "3px",
              }}
            />
          )}
          <div>
            <strong style={{ fontSize: "17px" }}>
              {lang === "en" ? "Admin Control Panel" : "অ্যাডমিন কন্ট্রোল প্যানেল"}
            </strong>
            <div style={{ fontSize: "11.5px", color: "#cfe2f3", marginTop: "2px" }}>
              Admin: <strong>{ADMIN_EMAIL}</strong>
            </div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <button
            type="button"
            onClick={() => setLang("en")}
            style={{
              padding: "4px 10px",
              fontSize: "11.5px",
              fontWeight: "bold",
              border: "1px solid #fff",
              backgroundColor: lang === "en" ? "#fff" : "transparent",
              color: lang === "en" ? "#0b2d52" : "#fff",
              cursor: "pointer",
            }}
          >
            English
          </button>
          <button
            type="button"
            onClick={() => setLang("bn")}
            style={{
              padding: "4px 10px",
              fontSize: "11.5px",
              fontWeight: "bold",
              border: "1px solid #fff",
              backgroundColor: lang === "bn" ? "#fff" : "transparent",
              color: lang === "bn" ? "#0b2d52" : "#fff",
              cursor: "pointer",
            }}
          >
            বাংলা
          </button>
          <button
            type="button"
            onClick={() => {
              void fetchAllApplications();
              void fetchDocLinks();
              void fetchAccountRequests();
              void fetchSiteImages();
              void fetchSiteLinks();
            }}
            style={{
              backgroundColor: "#ffffff",
              color: "#0b2d52",
              border: "none",
              padding: "5px 12px",
              fontWeight: "bold",
              cursor: "pointer",
              fontSize: "12px",
            }}
          >
            {lang === "en" ? "Refresh" : "রিফ্রেশ"}
          </button>
          <button
            type="button"
            onClick={handleAdminLogout}
            style={{
              backgroundColor: "#b91c1c",
              color: "#ffffff",
              border: "1px solid #ffffff",
              padding: "5px 12px",
              fontWeight: "bold",
              cursor: "pointer",
              fontSize: "12px",
            }}
          >
            {lang === "en" ? "Logout" : "লগআউট"}
          </button>
        </div>
      </header>

      <main style={{ maxWidth: "1240px", margin: "18px auto", padding: "0 16px 40px" }}>
        <div style={{ backgroundColor: "#ffffff", border: "2px solid #0b2d52", marginBottom: "18px" }}>
          <div
            style={{
              backgroundColor: "#0b2d52",
              color: "#ffffff",
              padding: "9px 14px",
              fontWeight: "bold",
              fontSize: "13.5px",
            }}
          >
            {lang === "en"
              ? "Payment Receiving Numbers & Bank Details (bKash, Nagad, Rocket, Bank)"
              : "পেমেন্ট রিসিভিং নম্বর ও ব্যাংক তথ্য (যে নম্বরে আবেদনকারীরা পেমেন্ট করবেন)"}
          </div>
          <div
            style={{
              padding: "14px",
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
              gap: "12px",
            }}
          >
            {PAYMENT_RECEIVING_SLOTS.map((slot) => {
              const currentVal = siteLinkInputs[slot.key] || "";
              return (
                <div
                  key={slot.key}
                  style={{
                    border: "1px solid #cbd5e1",
                    padding: "10px",
                    backgroundColor: "#f8fafc",
                  }}
                >
                  <div style={{ fontWeight: "bold", fontSize: "12px", color: "#0b2d52", marginBottom: "6px" }}>
                    {slot.label}
                  </div>
                  <input
                    type="text"
                    value={currentVal}
                    onChange={(e) =>
                      setSiteLinkInputs((prev) => ({
                        ...prev,
                        [slot.key]: e.target.value,
                      }))
                    }
                    placeholder={slot.placeholder}
                    style={{
                      width: "100%",
                      height: "30px",
                      padding: "2px 8px",
                      border: "1px solid #94a3b8",
                      marginBottom: "8px",
                      backgroundColor: "#ffffff",
                    }}
                  />
                  <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                    <button
                      type="button"
                      onClick={() => handleSavePaymentReceivingValue(slot.key)}
                      disabled={savingLinkKey === slot.key}
                      style={{
                        backgroundColor: "#137333",
                        color: "#ffffff",
                        border: "none",
                        padding: "4px 12px",
                        fontWeight: "bold",
                        cursor: "pointer",
                        fontSize: "11.5px",
                      }}
                    >
                      {savingLinkKey === slot.key
                        ? lang === "en"
                          ? "Saving..."
                          : "সেভ হচ্ছে..."
                        : lang === "en"
                        ? "Save Number"
                        : "নম্বর সেভ করুন"}
                    </button>

                    {currentVal && (
                      <button
                        type="button"
                        onClick={() => handleDeleteSiteLink(slot.key)}
                        disabled={deletingLinkKey === slot.key}
                        style={{
                          backgroundColor: "#dc2626",
                          color: "#ffffff",
                          border: "none",
                          padding: "4px 10px",
                          fontWeight: "bold",
                          cursor: "pointer",
                          fontSize: "11.5px",
                        }}
                      >
                        {deletingLinkKey === slot.key
                          ? lang === "en"
                            ? "Removing..."
                            : "মুছছে..."
                          : lang === "en"
                          ? "Remove"
                          : "মুছুন"}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div style={{ backgroundColor: "#ffffff", border: "2px solid #0b2d52", marginBottom: "18px" }}>
          <div
            style={{
              backgroundColor: "#0b2d52",
              color: "#ffffff",
              padding: "9px 14px",
              fontWeight: "bold",
              fontSize: "13.5px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "8px",
            }}
          >
            <span>
              {`Application Form (${activeGeneralApps.length} Active • ${hiddenGeneralApps.length} Hidden/Approved)`}
            </span>
            {hiddenGeneralApps.length > 0 && (
              <button
                type="button"
                onClick={() => setShowHiddenGeneral((prev) => !prev)}
                style={{
                  backgroundColor: "#ffffff",
                  color: "#0b2d52",
                  border: "none",
                  padding: "4px 10px",
                  fontWeight: "bold",
                  cursor: "pointer",
                  fontSize: "11.5px",
                }}
              >
                {showHiddenGeneral
                  ? "লুকানো আবেদন লুকান"
                  : `লুকানো আবেদন বের করুন (${hiddenGeneralApps.length})`}
              </button>
            )}
          </div>

          {visibleGeneralApps.length === 0 ? (
            <div style={{ padding: "14px", fontSize: "12.5px", color: "#555" }}>
              {hiddenGeneralApps.length > 0
                ? "সব Application Form অ্যাপ্রুভ হয়ে লুকিয়ে আছে। উপরে 'লুকানো আবেদন বের করুন' বাটনে ক্লিক করে দেখতে পারবেন।"
                : "কোনো Application Form সাবমিট হয়নি।"}
            </div>
          ) : (
            <div
              style={{
                padding: "14px",
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
                gap: "16px",
                alignItems: "start",
              }}
            >
              <div style={{ border: "1px solid #cbd5e1", backgroundColor: "#f8fafc" }}>
                <div style={{ maxHeight: "460px", overflowY: "auto" }}>
                  {visibleGeneralApps.map((gApp) => {
                    const isActive = selectedGeneralApp?.id === gApp.id;
                    const approved = isApprovedStatus(gApp.status);
                    return (
                      <div
                        key={gApp.id}
                        onClick={() => setSelectedGeneralApp(gApp)}
                        style={{
                          padding: "10px 12px",
                          borderBottom: "1px solid #cbd5e1",
                          cursor: "pointer",
                          backgroundColor: isActive ? "#e0f2fe" : "#ffffff",
                          borderLeft: isActive ? "4px solid #005ea5" : "4px solid transparent",
                        }}
                      >
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "6px" }}>
                          <strong style={{ color: "#0b2d52", fontSize: "13px" }}>{gApp.applicant_name}</strong>
                          <span
                            style={{
                              fontSize: "10.5px",
                              fontWeight: "bold",
                              padding: "2px 7px",
                              backgroundColor: approved ? "#dcfce7" : "#fef3c7",
                              color: approved ? "#15803d" : "#92400e",
                            }}
                          >
                            {approved ? `${gApp.status} (Hidden)` : gApp.status}
                          </span>
                        </div>
                        <div style={{ fontSize: "11.5px", color: "#334155", marginTop: "3px" }}>
                          Ref: <strong>{gApp.trn_number}</strong> • PP: <strong>{gApp.passport_number}</strong>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {selectedGeneralApp &&
                renderDetailReviewPanel(selectedGeneralApp, "Application Form")}
            </div>
          )}
        </div>

        <div style={{ backgroundColor: "#ffffff", border: "2px solid #1b365d", marginBottom: "18px" }}>
          <div
            style={{
              backgroundColor: "#1b365d",
              color: "#ffffff",
              padding: "9px 14px",
              fontWeight: "bold",
              fontSize: "13.5px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "8px",
            }}
          >
            <span>
              {`Visa Application Form (${activeVisaApps.length} Active • ${hiddenVisaApps.length} Hidden/Approved)`}
            </span>
            {hiddenVisaApps.length > 0 && (
              <button
                type="button"
                onClick={() => setShowHiddenVisa((prev) => !prev)}
                style={{
                  backgroundColor: "#ffffff",
                  color: "#1b365d",
                  border: "none",
                  padding: "4px 10px",
                  fontWeight: "bold",
                  cursor: "pointer",
                  fontSize: "11.5px",
                }}
              >
                {showHiddenVisa
                  ? "লুকানো ভিসা আবেদন লুকান"
                  : `লুকানো ভিসা আবেদন বের করুন (${hiddenVisaApps.length})`}
              </button>
            )}
          </div>

          {visibleVisaApps.length === 0 ? (
            <div style={{ padding: "14px", fontSize: "12.5px", color: "#555" }}>
              {hiddenVisaApps.length > 0
                ? "সব Visa Application Form অ্যাপ্রুভ হয়ে লুকিয়ে আছে। উপরে 'লুকানো ভিসা আবেদন বের করুন' বাটনে ক্লিক করে দেখতে পারবেন।"
                : "কোনো Visa Application Form সাবমিট হয়নি।"}
            </div>
          ) : (
            <div
              style={{
                padding: "14px",
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
                gap: "16px",
                alignItems: "start",
              }}
            >
              <div style={{ border: "1px solid #cbd5e1", backgroundColor: "#f8fafc" }}>
                <div style={{ maxHeight: "460px", overflowY: "auto" }}>
                  {visibleVisaApps.map((vApp) => {
                    const isActive = selectedVisaApp?.id === vApp.id;
                    const approved = isApprovedStatus(vApp.status);
                    return (
                      <div
                        key={vApp.id}
                        onClick={() => setSelectedVisaApp(vApp)}
                        style={{
                          padding: "10px 12px",
                          borderBottom: "1px solid #cbd5e1",
                          cursor: "pointer",
                          backgroundColor: isActive ? "#e0f2fe" : "#ffffff",
                          borderLeft: isActive ? "4px solid #005ea5" : "4px solid transparent",
                        }}
                      >
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "6px" }}>
                          <strong style={{ color: "#0b2d52", fontSize: "13px" }}>{vApp.applicant_name}</strong>
                          <span
                            style={{
                              fontSize: "10.5px",
                              fontWeight: "bold",
                              padding: "2px 7px",
                              backgroundColor: approved ? "#dcfce7" : "#fef3c7",
                              color: approved ? "#15803d" : "#92400e",
                            }}
                          >
                            {approved ? `${vApp.status} (Hidden)` : vApp.status}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {selectedVisaApp &&
                renderPhotosOnlyReviewPanel(selectedVisaApp, "Visa Application Form")}
            </div>
          )}
        </div>

        <div style={{ backgroundColor: "#ffffff", border: "2px solid #0b2d52", marginBottom: "18px" }}>
          <div
            style={{
              backgroundColor: "#0b2d52",
              color: "#ffffff",
              padding: "9px 14px",
              fontWeight: "bold",
              fontSize: "13.5px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "8px",
            }}
          >
            <span>Biometric Fingerprint &amp; Appointment Letter</span>
            {hiddenBiometricApps.length > 0 && (
              <button
                type="button"
                onClick={() => setShowHiddenBiometric((prev) => !prev)}
                style={{
                  backgroundColor: "#ffffff",
                  color: "#0b2d52",
                  border: "none",
                  padding: "3px 9px",
                  fontWeight: "bold",
                  cursor: "pointer",
                  fontSize: "11px",
                }}
              >
                {showHiddenBiometric
                  ? "লুকানো তালিকা লুকান"
                  : `লুকানো তালিকা (${hiddenBiometricApps.length})`}
              </button>
            )}
          </div>

          <div style={{ padding: "14px" }}>
            {activeBiometricApps.length === 0 ? (
              <div style={{ fontSize: "12.5px", color: "#555" }}>
                {hiddenBiometricApps.length > 0
                  ? "অ্যাপ্রুভকৃত এন্ট্রিগুলো লুকানো আছে।"
                  : "কোনো এন্ট্রি নেই।"}
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                {activeBiometricApps.map((bApp) => {
                  const bioImages = extractImagesFromFormData(bApp.form_data);
                  return (
                    <div
                      key={bApp.id}
                      style={{
                        border: "1px solid #cbd5e1",
                        padding: "12px",
                        backgroundColor: "#f8fafc",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          marginBottom: "10px",
                          flexWrap: "wrap",
                          gap: "8px",
                        }}
                      >
                        <strong style={{ color: "#0b2d52", fontSize: "13px" }}>
                          {bApp.applicant_name || "Biometric Entry"}
                        </strong>

                        <div style={{ display: "flex", gap: "8px" }}>
                          <button
                            type="button"
                            onClick={() => {
                              setEdits((prev) => ({
                                ...prev,
                                [bApp.id]: {
                                  status: "Approved",
                                  admin_note: prev[bApp.id]?.admin_note || bApp.admin_note || "",
                                },
                              }));
                              void handleApproveAndSendCustomPdf({
                                ...bApp,
                                status: "Approved",
                              });
                            }}
                            disabled={savingId === bApp.id}
                            style={{
                              backgroundColor: "#137333",
                              color: "#ffffff",
                              border: "none",
                              padding: "5px 12px",
                              fontWeight: "bold",
                              cursor: "pointer",
                              fontSize: "11.5px",
                            }}
                          >
                            {savingId === bApp.id ? "..." : "Approve"}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleRejectApplication(bApp)}
                            disabled={savingId === bApp.id}
                            style={{
                              backgroundColor: "#dc2626",
                              color: "#ffffff",
                              border: "none",
                              padding: "5px 12px",
                              fontWeight: "bold",
                              cursor: "pointer",
                              fontSize: "11.5px",
                            }}
                          >
                            {savingId === bApp.id ? "..." : "Reject"}
                          </button>
                        </div>
                      </div>

                      {bioImages.length === 0 ? (
                        <div style={{ fontSize: "12px", color: "#64748b" }}>
                          {lang === "en" ? "No photos submitted." : "কোনো ছবি জমা দেওয়া হয়নি।"}
                        </div>
                      ) : (
                        <div
                          style={{
                            display: "grid",
                            gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
                            gap: "10px",
                          }}
                        >
                          {bioImages.map((img, idx) => (
                            <div
                              key={`${bApp.id}-img-${idx}`}
                              style={{
                                border: "1px solid #cbd5e1",
                                padding: "6px",
                                textAlign: "center",
                                backgroundColor: "#ffffff",
                              }}
                            >
                              <div style={{ fontSize: "11px", fontWeight: "bold", marginBottom: "4px" }}>
                                {img.label}
                              </div>
                              <img
                                src={img.src}
                                alt={img.label}
                                style={{ width: "100%", height: "145px", objectFit: "cover", border: "1px solid #94a3b8" }}
                              />
                              <div style={{ marginTop: "4px" }}>
                                <a href={img.src} target="_blank" rel="noreferrer" style={{ fontSize: "11px" }}>
                                  Open Full Size
                                </a>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {showHiddenBiometric && hiddenBiometricApps.length > 0 && (
              <div
                style={{
                  marginTop: "12px",
                  padding: "10px 12px",
                  border: "1px dashed #94a3b8",
                  backgroundColor: "#f1f5f9",
                }}
              >
                {hiddenBiometricApps.map((hApp) => (
                  <div key={hApp.id} style={{ padding: "4px 0", fontWeight: "bold", color: "#334155" }}>
                    {hApp.applicant_name} ({hApp.status})
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div style={{ backgroundColor: "#ffffff", border: "1px solid #b8c2cc", marginBottom: "18px" }}>
          <div
            style={{
              backgroundColor: "#1b365d",
              color: "#ffffff",
              padding: "9px 14px",
              fontWeight: "bold",
              fontSize: "13.5px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "8px",
            }}
          >
            <span>
              {lang === "en"
                ? `All Applications & Member Accounts (${filteredApplications.length})`
                : `সকল আবেদন ও সদস্য অ্যাকাউন্ট (${filteredApplications.length})`}
            </span>

            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={
                  lang === "en"
                    ? "Search TRN, Name, Passport, Email..."
                    : "TRN, নাম, পাসপোর্ট বা ইমেইল খুঁজুন..."
                }
                style={{ height: "26px", padding: "2px 8px", fontSize: "12px", color: "#111", width: "220px" }}
              />
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                style={{ height: "26px", padding: "2px 8px", fontSize: "12px", color: "#111", fontWeight: "bold" }}
              >
                <option value="ALL">{lang === "en" ? "All Status" : "সব স্ট্যাটাস"}</option>
                <option value="PENDING">{lang === "en" ? "Pending / Submitted" : "পেন্ডিং"}</option>
                <option value="APPROVED">{lang === "en" ? "Approved / Granted" : "অ্যাপ্রুভড"}</option>
                <option value="REFUSED">{lang === "en" ? "Refused" : "রিফিউজড"}</option>
              </select>
            </div>
          </div>

          <div style={{ padding: "14px", overflowX: "auto" }}>
            {loading ? (
              <p style={{ margin: 0 }}>{lang === "en" ? "Loading applications..." : "লোড হচ্ছে..."}</p>
            ) : filteredApplications.length === 0 ? (
              <p style={{ margin: 0 }}>{lang === "en" ? "No applications found." : "কোনো আবেদন পাওয়া যায়নি।"}</p>
            ) : (
              <table style={{ width: "100%", borderCollapse: "collapse", border: "1px solid #ccc", fontSize: "12px" }}>
                <thead>
                  <tr style={{ backgroundColor: "#e9eef4", textAlign: "left" }}>
                    <th style={{ padding: "8px", border: "1px solid #ccc" }}>TRN / Ref</th>
                    <th style={{ padding: "8px", border: "1px solid #ccc" }}>Applicant &amp; Email</th>
                    <th style={{ padding: "8px", border: "1px solid #ccc" }}>Passport &amp; Visa</th>
                    <th style={{ padding: "8px", border: "1px solid #ccc" }}>Payment Verification</th>
                    <th style={{ padding: "8px", border: "1px solid #ccc" }}>Status &amp; Note</th>
                    <th style={{ padding: "8px", border: "1px solid #ccc" }}>PDF &amp; Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredApplications.map((app) => {
                    const rowEdit = edits[app.id] || { status: app.status, admin_note: app.admin_note };
                    const chosenPdf = appPdfFiles[app.id];
                    const payInfo = extractPaymentSummary(app.form_data);
                    return (
                      <tr key={app.id}>
                        <td style={{ padding: "8px", border: "1px solid #ccc", fontFamily: "monospace", fontWeight: "bold" }}>
                          {app.trn_number}
                        </td>
                        <td style={{ padding: "8px", border: "1px solid #ccc" }}>
                          <strong>{app.applicant_name}</strong>
                          <div style={{ fontSize: "11px", color: "#475569" }}>{app.email}</div>
                        </td>
                        <td style={{ padding: "8px", border: "1px solid #ccc" }}>
                          <div>
                            PP: <strong>{app.passport_number}</strong>
                          </div>
                          <div style={{ fontSize: "11px", color: "#005ea5" }}>{app.visa_subclass}</div>
                        </td>
                        <td style={{ padding: "8px", border: "1px solid #ccc", backgroundColor: "#fffbeb" }}>
                          <div>
                            Method: <strong>{payInfo.method}</strong>
                          </div>
                          <div>
                            No: <strong style={{ fontFamily: "monospace" }}>{payInfo.paymentNumber}</strong>
                          </div>
                          <div>
                            Trx: <strong style={{ fontFamily: "monospace", color: "#137333" }}>{payInfo.transactionId}</strong>
                          </div>
                        </td>
                        <td style={{ padding: "8px", border: "1px solid #ccc" }}>
                          <select
                            value={rowEdit.status}
                            onChange={(e) =>
                              setEdits((prev) => ({
                                ...prev,
                                [app.id]: { ...rowEdit, status: e.target.value },
                              }))
                            }
                            style={{ width: "100%", height: "26px", marginBottom: "4px", fontWeight: "bold" }}
                          >
                            <option value="Submitted">Submitted</option>
                            <option value="Approved">Approved</option>
                            <option value="Granted">Granted</option>
                            <option value="Refused">Refused</option>
                          </select>
                          <input
                            type="text"
                            value={rowEdit.admin_note}
                            onChange={(e) =>
                              setEdits((prev) => ({
                                ...prev,
                                [app.id]: { ...rowEdit, admin_note: e.target.value },
                              }))
                            }
                            placeholder={lang === "en" ? "Admin note..." : "নোট লিখুন..."}
                            style={{ width: "100%", height: "24px", padding: "2px 6px" }}
                          />
                        </td>
                        <td style={{ padding: "8px", border: "1px solid #ccc" }}>
                          <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
                            <input
                              type="file"
                              accept=".pdf,application/pdf"
                              onChange={(e) => {
                                setAppPdfFiles((prev) => ({
                                  ...prev,
                                  [app.id]: e.target.files?.[0] || null,
                                }));
                              }}
                              style={{ fontSize: "10.5px" }}
                            />
                            {chosenPdf && (
                              <span style={{ fontSize: "10.5px", color: "#005ea5", fontWeight: "bold" }}>
                                {chosenPdf.name}
                              </span>
                            )}
                            <div style={{ display: "flex", gap: "5px", flexWrap: "wrap" }}>
                              <button
                                type="button"
                                onClick={() => handleApproveAndSendCustomPdf(app)}
                                disabled={savingId === app.id}
                                style={{
                                  backgroundColor: "#137333",
                                  color: "#fff",
                                  border: "none",
                                  padding: "4px 8px",
                                  fontWeight: "bold",
                                  cursor: "pointer",
                                  fontSize: "11px",
                                }}
                              >
                                {savingId === app.id
                                  ? lang === "en"
                                    ? "Saving..."
                                    : "সেভ হচ্ছে..."
                                  : lang === "en"
                                  ? "Save & Send"
                                  : "সেভ ও পাঠান"}
                              </button>

                              {app.approved_pdf_url && (
                                <a
                                  href={app.approved_pdf_url}
                                  target="_blank"
                                  rel="noreferrer"
                                  style={{
                                    backgroundColor: "#005ea5",
                                    color: "#fff",
                                    textDecoration: "none",
                                    padding: "4px 8px",
                                    fontWeight: "bold",
                                    fontSize: "11px",
                                  }}
                                >
                                  PDF
                                </a>
                              )}

                              {app.approved_pdf_url && (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteMemberPdf(app)}
                                  disabled={deletingAppPdfId === app.id}
                                  style={{
                                    backgroundColor: "#b45309",
                                    color: "#fff",
                                    border: "none",
                                    padding: "4px 8px",
                                    fontWeight: "bold",
                                    cursor: "pointer",
                                    fontSize: "11px",
                                  }}
                                >
                                  {lang === "en" ? "Del PDF" : "PDF মুছুন"}
                                </button>
                              )}

                              <button
                                type="button"
                                onClick={() => handleDeleteMemberAccount(app)}
                                disabled={deletingMemberAppId === app.id}
                                style={{
                                  backgroundColor: "#dc2626",
                                  color: "#fff",
                                  border: "none",
                                  padding: "4px 8px",
                                  fontWeight: "bold",
                                  cursor: "pointer",
                                  fontSize: "11px",
                                }}
                              >
                                {deletingMemberAppId === app.id
                                  ? lang === "en"
                                    ? "Deleting..."
                                    : "মুছছে..."
                                  : lang === "en"
                                  ? "Delete"
                                  : "ডিলিট"}
                              </button>
                            </div>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>

        <div style={{ backgroundColor: "#ffffff", border: "1px solid #b8c2cc", marginBottom: "18px" }}>
          <div style={{ backgroundColor: "#1b365d", color: "#ffffff", padding: "9px 14px", fontWeight: "bold", fontSize: "13.5px" }}>
            {lang === "en"
              ? `Account Requests (${accountRequests.length})`
              : `অ্যাকাউন্ট রিকোয়েস্টসমূহ (${accountRequests.length})`}
          </div>
          <div style={{ padding: "14px", overflowX: "auto" }}>
            {accountRequests.length === 0 ? (
              <p style={{ margin: 0 }}>{lang === "en" ? "No account requests found." : "কোনো অ্যাকাউন্ট রিকোয়েস্ট নেই।"}</p>
            ) : (
              <table style={{ width: "100%", borderCollapse: "collapse", border: "1px solid #ccc", fontSize: "12px" }}>
                <thead>
                  <tr style={{ backgroundColor: "#e9eef4", textAlign: "left" }}>
                    <th style={{ padding: "8px", border: "1px solid #ccc" }}>Full Name</th>
                    <th style={{ padding: "8px", border: "1px solid #ccc" }}>Email</th>
                    <th style={{ padding: "8px", border: "1px solid #ccc" }}>Status</th>
                    <th style={{ padding: "8px", border: "1px solid #ccc" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {accountRequests.map((reqItem) => {
                    const currentStatus = reqStatusEdits[reqItem.id] || reqItem.status || "Pending";
                    return (
                      <tr key={reqItem.id}>
                        <td style={{ padding: "8px", border: "1px solid #ccc", fontWeight: "bold" }}>{reqItem.full_name}</td>
                        <td style={{ padding: "8px", border: "1px solid #ccc" }}>{reqItem.email}</td>
                        <td style={{ padding: "8px", border: "1px solid #ccc" }}>
                          <select
                            value={currentStatus}
                            onChange={(e) =>
                              setReqStatusEdits((prev) => ({ ...prev, [reqItem.id]: e.target.value }))
                            }
                            style={{ height: "26px", padding: "2px 6px", fontWeight: "bold" }}
                          >
                            <option value="Pending">Pending</option>
                            <option value="Approved">Approved</option>
                            <option value="Rejected">Rejected</option>
                          </select>
                        </td>
                        <td style={{ padding: "8px", border: "1px solid #ccc" }}>
                          <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                            <button
                              type="button"
                              onClick={() => handleSaveAccountRequest(reqItem)}
                              disabled={savingReqId === reqItem.id}
                              style={{
                                backgroundColor: "#137333",
                                color: "#fff",
                                border: "none",
                                padding: "4px 10px",
                                fontWeight: "bold",
                                cursor: "pointer",
                              }}
                            >
                              {savingReqId === reqItem.id
                                ? lang === "en"
                                  ? "Saving..."
                                  : "সেভ হচ্ছে..."
                                : lang === "en"
                                ? "Save Status"
                                : "স্ট্যাটাস সেভ"}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteAccountRequest(reqItem)}
                              disabled={deletingReqId === reqItem.id}
                              style={{
                                backgroundColor: "#dc2626",
                                color: "#fff",
                                border: "none",
                                padding: "4px 10px",
                                fontWeight: "bold",
                                cursor: "pointer",
                              }}
                            >
                              {deletingReqId === reqItem.id
                                ? lang === "en"
                                  ? "Deleting..."
                                  : "মুছছে..."
                                : lang === "en"
                                ? "Delete"
                                : "ডিলিট"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>

        <div style={{ backgroundColor: "#ffffff", border: "1px solid #b8c2cc", marginBottom: "18px" }}>
          <div style={{ backgroundColor: "#1b365d", color: "#ffffff", padding: "9px 14px", fontWeight: "bold", fontSize: "13.5px" }}>
            {lang === "en"
              ? `Shareable PDF Document Codes (${docLinks.length})`
              : `শেয়ারযোগ্য PDF ডকুমেন্ট কোড (${docLinks.length})`}
          </div>
          <div style={{ padding: "14px" }}>
            <form
              onSubmit={handleAddPdfToCode}
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
                gap: "10px",
                marginBottom: "12px",
                backgroundColor: "#f8fafc",
                padding: "10px",
                border: "1px solid #cbd5e1",
              }}
            >
              <input
                type="text"
                value={customCode}
                onChange={(e) => setCustomCode(e.target.value.toUpperCase())}
                placeholder={lang === "en" ? "Code (e.g. DOC101)" : "কোড (যেমন: DOC101)"}
                required
                style={{ height: "30px", padding: "2px 8px", fontFamily: "monospace", fontWeight: "bold" }}
              />
              <input
                type="text"
                value={docHolderName}
                onChange={(e) => setDocHolderName(e.target.value)}
                placeholder={lang === "en" ? "Applicant Name" : "আবেদনকারীর নাম"}
                style={{ height: "30px", padding: "2px 8px" }}
              />
              <input
                type="text"
                value={directPdfUrl}
                onChange={(e) => setDirectPdfUrl(e.target.value)}
                placeholder={
                  lang === "en"
                    ? "Direct PDF URL (https://...)"
                    : "সরাসরি PDF লিংক (https://...)"
                }
                style={{ height: "30px", padding: "2px 8px" }}
              />
              <input
                type="file"
                accept=".pdf,application/pdf"
                onChange={(e) => {
                  setUploadPdfFile(e.target.files?.[0] || null);
                  setGeneratedLinkMsg(null);
                }}
                style={{ fontSize: "11px" }}
              />
              <button
                type="submit"
                disabled={uploadingPdf}
                style={{
                  backgroundColor: "#005ea5",
                  color: "#fff",
                  border: "none",
                  padding: "6px 12px",
                  fontWeight: "bold",
                  cursor: "pointer",
                }}
              >
                {uploadingPdf
                  ? lang === "en"
                    ? "Uploading..."
                    : "আপলোড হচ্ছে..."
                  : lang === "en"
                  ? "Create PDF Link"
                  : "PDF লিংক তৈরি করুন"}
              </button>
            </form>

            {generatedLinkMsg && (
              <div
                style={{
                  backgroundColor: "#e6f4ea",
                  border: "1px solid #137333",
                  padding: "8px 12px",
                  marginBottom: "12px",
                  fontWeight: "bold",
                  color: "#137333",
                }}
              >
                Shareable Link:{" "}
                <a href={generatedLinkMsg} target="_blank" rel="noreferrer">
                  {generatedLinkMsg}
                </a>
              </div>
            )}

            {docLinks.length > 0 && (
              <table style={{ width: "100%", borderCollapse: "collapse", border: "1px solid #ccc", fontSize: "12px" }}>
                <thead>
                  <tr style={{ backgroundColor: "#e9eef4", textAlign: "left" }}>
                    <th style={{ padding: "8px", border: "1px solid #ccc" }}>Code</th>
                    <th style={{ padding: "8px", border: "1px solid #ccc" }}>Applicant</th>
                    <th style={{ padding: "8px", border: "1px solid #ccc" }}>Current PDF</th>
                    <th style={{ padding: "8px", border: "1px solid #ccc" }}>Choose New PDF</th>
                    <th style={{ padding: "8px", border: "1px solid #ccc" }}>Save &amp; Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {docLinks.map((item) => {
                    const rowEdit = docRowEdits[item.id] || {
                      doc_code: item.doc_code,
                      applicant_name: item.applicant_name,
                      file: null,
                    };
                    return (
                      <tr key={item.id}>
                        <td style={{ padding: "8px", border: "1px solid #ccc" }}>
                          <input
                            type="text"
                            value={rowEdit.doc_code}
                            onChange={(e) =>
                              setDocRowEdits((prev) => ({
                                ...prev,
                                [item.id]: { ...rowEdit, doc_code: e.target.value.toUpperCase() },
                              }))
                            }
                            style={{
                              width: "95px",
                              padding: "3px 6px",
                              fontFamily: "monospace",
                              fontWeight: "bold",
                              textTransform: "uppercase",
                            }}
                          />
                        </td>
                        <td style={{ padding: "8px", border: "1px solid #ccc" }}>
                          <input
                            type="text"
                            value={rowEdit.applicant_name}
                            onChange={(e) =>
                              setDocRowEdits((prev) => ({
                                ...prev,
                                [item.id]: { ...rowEdit, applicant_name: e.target.value },
                              }))
                            }
                            style={{ width: "150px", padding: "3px 6px" }}
                          />
                        </td>
                        <td style={{ padding: "8px", border: "1px solid #ccc" }}>
                          <a href={item.file_url} target="_blank" rel="noreferrer" style={{ fontWeight: "bold", color: "#005ea5" }}>
                            {item.file_name}
                          </a>
                        </td>
                        <td style={{ padding: "8px", border: "1px solid #ccc" }}>
                          <input
                            type="file"
                            accept=".pdf,application/pdf"
                            onChange={(e) => {
                              setDocRowEdits((prev) => ({
                                ...prev,
                                [item.id]: { ...rowEdit, file: e.target.files?.[0] || null },
                              }));
                            }}
                            style={{ fontSize: "11px" }}
                          />
                        </td>
                        <td style={{ padding: "8px", border: "1px solid #ccc" }}>
                          <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                            <button
                              type="button"
                              onClick={() => handleSaveDocRow(item)}
                              disabled={savingDocRowId === item.id}
                              style={{
                                backgroundColor: "#137333",
                                color: "#fff",
                                border: "none",
                                padding: "4px 10px",
                                fontWeight: "bold",
                                cursor: "pointer",
                              }}
                            >
                              {savingDocRowId === item.id
                                ? lang === "en"
                                  ? "Saving..."
                                  : "সেভ হচ্ছে..."
                                : "Save"}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteSinglePdf(item.id)}
                              style={{
                                backgroundColor: "#dc2626",
                                color: "#fff",
                                border: "none",
                                padding: "4px 10px",
                                fontWeight: "bold",
                                cursor: "pointer",
                              }}
                            >
                              {lang === "en" ? "Delete" : "ডিলিট"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>

        <div style={{ backgroundColor: "#ffffff", border: "1px solid #b8c2cc", marginBottom: "18px" }}>
          <div
            style={{
              backgroundColor: "#1b365d",
              color: "#ffffff",
              padding: "9px 14px",
              fontWeight: "bold",
              fontSize: "13.5px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "8px",
            }}
          >
            <span>
              {lang === "en"
                ? `Homepage Options Link Manager (${visibleLinkSlots.length})`
                : `হোমপেজ অপশন লিংক ম্যানেজার (${visibleLinkSlots.length})`}
            </span>
            <select
              value={linkFilterGroup}
              onChange={(e) => setLinkFilterGroup(e.target.value)}
              style={{ height: "25px", padding: "2px 8px", color: "#111", fontWeight: "bold" }}
            >
              {linkGroups.map((grp) => (
                <option key={grp} value={grp}>
                  {grp === "ALL" ? (lang === "en" ? "All Sections" : "সব সেকশন") : grp}
                </option>
              ))}
            </select>
          </div>

          <div style={{ padding: "14px", overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", border: "1px solid #ccc", fontSize: "12px" }}>
              <thead>
                <tr style={{ backgroundColor: "#e9eef4", textAlign: "left" }}>
                  <th style={{ padding: "8px", border: "1px solid #ccc" }}>Section</th>
                  <th style={{ padding: "8px", border: "1px solid #ccc" }}>Homepage Option</th>
                  <th style={{ padding: "8px", border: "1px solid #ccc" }}>Link URL</th>
                  <th style={{ padding: "8px", border: "1px solid #ccc" }}>Save &amp; Remove</th>
                </tr>
              </thead>
              <tbody>
                {visibleLinkSlots.map((slot) => {
                  const currentUrl = siteLinkInputs[slot.key] || "";
                  return (
                    <tr key={slot.key}>
                      <td style={{ padding: "8px", border: "1px solid #ccc", fontWeight: "bold", color: "#0b2d52" }}>
                        {slot.group}
                      </td>
                      <td style={{ padding: "8px", border: "1px solid #ccc" }}>
                        <strong>{slot.label}</strong>
                        <div style={{ fontSize: "10.5px", color: "#64748b", fontFamily: "monospace" }}>{slot.key}</div>
                      </td>
                      <td style={{ padding: "8px", border: "1px solid #ccc" }}>
                        <input
                          type="text"
                          value={currentUrl}
                          onChange={(e) =>
                            setSiteLinkInputs((prev) => ({
                              ...prev,
                              [slot.key]: e.target.value,
                            }))
                          }
                          placeholder="https://example.com or /path"
                          style={{
                            width: "100%",
                            minWidth: "240px",
                            height: "28px",
                            padding: "2px 8px",
                            border: "1px solid #94a3b8",
                          }}
                        />
                      </td>
                      <td style={{ padding: "8px", border: "1px solid #ccc" }}>
                        <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                          <button
                            type="button"
                            onClick={() => handleSaveSiteLink(slot.key)}
                            disabled={savingLinkKey === slot.key}
                            style={{
                              backgroundColor: "#137333",
                              color: "#fff",
                              border: "none",
                              padding: "4px 12px",
                              fontWeight: "bold",
                              cursor: "pointer",
                              fontSize: "11.5px",
                            }}
                          >
                            {savingLinkKey === slot.key
                              ? lang === "en"
                                ? "Saving..."
                                : "সেভ হচ্ছে..."
                              : lang === "en"
                              ? "Save"
                              : "সেভ"}
                          </button>
                          {currentUrl && (
                            <button
                              type="button"
                              onClick={() => handleDeleteSiteLink(slot.key)}
                              disabled={deletingLinkKey === slot.key}
                              style={{
                                backgroundColor: "#dc2626",
                                color: "#fff",
                                border: "none",
                                padding: "4px 10px",
                                fontWeight: "bold",
                                cursor: "pointer",
                                fontSize: "11.5px",
                              }}
                            >
                              {deletingLinkKey === slot.key
                                ? lang === "en"
                                  ? "Removing..."
                                  : "মুছছে..."
                                : lang === "en"
                                ? "Remove"
                                : "মুছুন"}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div style={{ backgroundColor: "#ffffff", border: "1px solid #b8c2cc", marginBottom: "18px" }}>
          <div
            style={{
              backgroundColor: "#0b2d52",
              color: "#ffffff",
              padding: "9px 14px",
              fontWeight: "bold",
              fontSize: "13.5px",
            }}
          >
            {lang === "en"
              ? `Site Logos & Homepage Images Manager (${IMAGE_SLOTS.length})`
              : `সাইট লোগো ও হোমপেজ ইমেজ ম্যানেজার (${IMAGE_SLOTS.length})`}
          </div>

          <div
            style={{
              padding: "14px",
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
              gap: "12px",
            }}
          >
            {IMAGE_SLOTS.map((imgSlot) => {
              const currentImgUrl = siteImages[imgSlot.key];
              const chosenFile = selectedSlotFiles[imgSlot.key];

              return (
                <div
                  key={imgSlot.key}
                  style={{
                    border: "1px solid #cbd5e1",
                    padding: "10px",
                    backgroundColor: "#f8fafc",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    gap: "8px",
                  }}
                >
                  <div>
                    <div style={{ fontWeight: "bold", fontSize: "12px", color: "#0b2d52" }}>
                      {imgSlot.label}
                    </div>
                    <div style={{ fontSize: "10.5px", color: "#64748b", fontFamily: "monospace", marginTop: "2px" }}>
                      {imgSlot.key}
                    </div>

                    <div
                      style={{
                        marginTop: "8px",
                        height: "110px",
                        border: "1px solid #cbd5e1",
                        backgroundColor: "#ffffff",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        overflow: "hidden",
                      }}
                    >
                      {currentImgUrl ? (
                        <img
                          src={currentImgUrl}
                          alt={imgSlot.label}
                          style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }}
                        />
                      ) : (
                        <span style={{ fontSize: "11px", color: "#94a3b8" }}>
                          {lang === "en" ? "No image set" : "কোনো ছবি সেট করা নেই"}
                        </span>
                      )}
                    </div>
                  </div>

                  <div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) =>
                        setSelectedSlotFiles((prev) => ({
                          ...prev,
                          [imgSlot.key]: e.target.files?.[0] || null,
                        }))
                      }
                      style={{ fontSize: "11px", width: "100%", marginBottom: "6px" }}
                    />
                    {chosenFile && (
                      <div style={{ fontSize: "10.5px", color: "#005ea5", fontWeight: "bold", marginBottom: "6px" }}>
                        {chosenFile.name}
                      </div>
                    )}

                    <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                      <button
                        type="button"
                        onClick={() => handleSaveHomepageImage(imgSlot.key)}
                        disabled={savingSlotKey === imgSlot.key}
                        style={{
                          backgroundColor: "#137333",
                          color: "#ffffff",
                          border: "none",
                          padding: "4px 10px",
                          fontWeight: "bold",
                          cursor: "pointer",
                          fontSize: "11.5px",
                        }}
                      >
                        {savingSlotKey === imgSlot.key
                          ? lang === "en"
                            ? "Uploading..."
                            : "আপলোড হচ্ছে..."
                          : lang === "en"
                          ? "Save Image"
                          : "ছবি সেভ করুন"}
                      </button>

                      {currentImgUrl && (
                        <button
                          type="button"
                          onClick={() => handleDeleteHomepageImage(imgSlot.key)}
                          disabled={deletingSlotKey === imgSlot.key}
                          style={{
                            backgroundColor: "#dc2626",
                            color: "#ffffff",
                            border: "none",
                            padding: "4px 10px",
                            fontWeight: "bold",
                            cursor: "pointer",
                            fontSize: "11.5px",
                          }}
                        >
                          {deletingSlotKey === imgSlot.key
                            ? lang === "en"
                              ? "Removing..."
                              : "মুছছে..."
                            : lang === "en"
                            ? "Remove"
                            : "মুছুন"}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}