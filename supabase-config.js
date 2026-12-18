// À remplir. Sans SUPABASE_URL / SUPABASE_ANON_KEY, le site tourne en mode démo local (données dans le navigateur).
window.SKT_CONFIG = {
  SUPABASE_URL: "",
  SUPABASE_ANON_KEY: "",
  // Code d'installation du compte PATRON (à changer avant la mise en ligne)
  ADMIN_SETUP_CODE: "CHANGE-MOI-2026",
  // WhatsApp (format international sans +) : le 1er reçoit les notifications de commandes confirmées
  WA: ["24166390356", "24177181624"],
  // Numéros où le client envoie son paiement (à vérifier)
  MOOV: "+241 66 39 03 56",
  AIRTEL: "+241 77 18 16 24",
  // Frais de livraison en FCFA (à ajuster)
  FEES: { l: 2000, a: 4000 }
};
