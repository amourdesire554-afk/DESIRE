# DESIRE CHOP — modules et priorités issus de l’analyse du marché

Analyse réalisée le 5 décembre 2026. Cette feuille de route s’inspire des domaines couverts par SAP S/4HANA Cloud, Microsoft Dynamics 365 et Oracle NetSuite, et des évolutions relevées par Gartner, la Commission européenne, l’IFRS Foundation et le World Economic Forum.

## Ce que l’analyse indique

- **L’ERP converge avec le CRM et les opérations.** Les suites de référence relient ventes, service, finances, achats, stocks, entrepôts, chaîne logistique et ressources humaines. DESIRE CHOP doit donc partager les mêmes clients, articles, commandes et écritures entre modules.
- **L’automatisation assistée par IA devient une capacité de plateforme.** Gartner estimait en août 2025 que 40 % des applications d’entreprise intégreraient des agents IA spécialisés d’ici fin 2026. Cela justifie un module transversal d’automatisation, avec validation humaine, droits contrôlés, journalisation et possibilité d’annuler les actions.
- **La facturation électronique et le reporting fiscal se généralisent par juridiction.** Le paquet européen ViDA, adopté en mars 2025, prévoit un reporting numérique pour les transactions B2B transfrontalières à partir de juillet 2030. Il faut concevoir un moteur de conformité configurable par pays, sans coder une réglementation unique dans le cœur du produit.
- **La résilience et la visibilité des fournisseurs sont des besoins de gestion et de sécurité.** Le Global Cybersecurity Outlook 2026 du WEF rapporte que 65 % des grandes entreprises interrogées citent les vulnérabilités de tiers et de chaîne d’approvisionnement comme leur principal défi cyber.
- **Le reporting de durabilité progresse, mais les échéances diffèrent selon les pays.** L’IFRS Foundation indique que les juridictions décident de l’adoption des normes ISSB. Le module doit donc rester activable selon le pays, le secteur et la taille de l’entreprise.
- **Les paiements mobiles et l’interopérabilité sont particulièrement importants en Afrique.** La GSMA rapporte 155 milliards de dollars de paiements marchands mobiles en 2025. La BEAC publie des règles CEMAC sur les services de paiement, l’interopérabilité et l’interbancarité. Le produit doit prévoir plusieurs canaux, la réconciliation, les remboursements et les litiges, via des intégrations conformes aux partenaires et règles locales.
- **L’adoption par les PME dépend aussi du coût, de la simplicité et de la confiance.** L’enquête OCDE 2025 relève des freins comme le coût de maintenance, le temps de formation, le matériel et les inquiétudes sur les données et les risques juridiques liés à l’IA. Il faut concevoir un déploiement progressif, une interface mobile simple, des outils d’import/export, une aide intégrée et des fonctions activables à la demande.
- **Les paiements et l’IA augmentent la nécessité de contrôles anti-fraude et de résolution des litiges.** Les rapports GSMA et Banque mondiale sur les paiements instantanés en Afrique mettent en avant l’interopérabilité, la protection des utilisateurs, la fraude et les mécanismes de recours. Les opérations financières devront être traçables, idempotentes et conciliables.

## Catalogue cible

### CRM, ventes et expérience client

Clients et contacts; prospects; marketing et campagnes; devis; contrats; ventes et commandes; facturation électronique; comptes clients, paiements et relances; commerce en ligne et point de vente; service client; interventions terrain; retours, garanties et remboursements.

### Produits, achats et chaîne logistique

Catalogue produits et services; prix et promotions; fournisseurs; demandes de prix et achats; stocks et inventaires; multi-entrepôts; préparation, expédition et transport; livraisons et retours; prévisions de demande et réapprovisionnement; évaluation des risques fournisseurs; qualité, lots et traçabilité.

### Production, actifs et projets

Nomenclatures et production; planification des capacités; contrôle qualité; maintenance préventive et corrective; équipements et immobilisations; projets, temps, dépenses, ressources et rentabilité.

### Finance et conformité

Comptabilité générale et analytique; comptes fournisseurs; trésorerie et rapprochements; budgets et prévisions; immobilisations; taxes et règles fiscales par pays; factures structurées et rapports réglementaires; clôture et états financiers; indicateurs de durabilité selon les obligations applicables.

Inclure les paiements mobiles et par QR/code USSD via des passerelles partenaires, la caisse et la réconciliation multi-canal, les remboursements, les litiges et la détection d’anomalies. Pour la CEMAC, s’intégrer aux prestataires autorisés et suivre les règles applicables, sans prétendre remplacer le système de paiement régional.

### Personnes et gouvernance

Dossiers employés, congés et temps; utilisateurs, rôles et accès; organisation multi-entité; workflows et approbations; journal d’audit; sécurité des sessions et des intégrations; tableaux de bord et rapports.

### Capacités transversales indispensables

- Multi-entreprise, multi-établissement, multi-devise et localisation par pays.
- API et connecteurs documentés; imports/exports contrôlés; webhooks.
- Automatisations et IA avec permissions minimales, approbation humaine, journal d’activité et explication des résultats.
- Traçabilité des changements, sauvegarde/restauration, gestion des erreurs et détection des opérations en double.
- Accès mobile et fonctionnement adapté aux connexions lentes; prise en charge des formats et moyens de paiement locaux.
- Parcours de démarrage et d’import des données, aide intégrée et formation progressive pour réduire le coût d’adoption des PME.
- Connecteurs de paiement séparés du cœur comptable; rapprochement automatique avec piste d’audit et gestion des doublons, échecs, remboursements et contestations.

## Ordre recommandé de réalisation

1. **Socle fiable :** organisations, utilisateurs, rôles, audit, paramètres pays/devise/taxe et intégrations.
2. **Opérations de base :** clients, fournisseurs, produits, stocks et achats.
3. **Cycle de vente :** prospects, devis, commandes, factures, paiements et retours.
4. **Pilotage financier :** comptabilité, trésorerie, budgets et rapports.
5. **Extensions métier :** entrepôts avancés, e-commerce/POS, service client, projets, RH, qualité, production et maintenance.
6. **Capacités différenciantes :** automatisations/IA gouvernées, visibilité des risques fournisseurs, paiements multi-canal et reporting de durabilité activable par marché.

Les entrées ajoutées au menu de l’application sont des **rubriques prévues**; elles ne signifient pas que les fonctions sont déjà développées. Chaque module devra être livré avec son modèle de données, ses règles d’accès, son API, son interface et ses vérifications avant d’être présenté comme opérationnel.

## Sources consultées

- SAP S/4HANA Cloud — domaines Finance, Manufacturing, Supply Chain, Procurement, Sales, Service et Asset Management: https://learning.sap.com/products/s4hana-cloud
- Microsoft Dynamics 365 — Sales, Customer Insights, Customer Service, Supply Chain, Finance, Commerce, Project Operations et Human Resources: https://www.microsoft.com/en-us/dynamics-365/what-is-dynamics-365
- Oracle NetSuite — ERP, Finance, Procurement, Inventory, Order Management, Warehouse, Supply Chain, CRM, Ecommerce et EPM: https://www.netsuite.com/portal/products.shtml
- Gartner, 26 août 2025 — prévision d’agents IA spécialisés dans les applications d’entreprise: https://www.gartner.com/en/newsroom/press-releases/2025-08-26-gartner-predicts-40-percent-of-enterprise-apps-will-feature-task-specific-ai-agents-by-2026-up-from-less-than-5-percent-in-2025
- Commission européenne — VAT in the Digital Age (ViDA), calendrier et reporting numérique: https://taxation-customs.ec.europa.eu/taxation/vat/vat-digital-age-vida_en
- World Economic Forum — Global Cybersecurity Outlook 2026: https://www.weforum.org/publications/global-cybersecurity-outlook-2026/
- IFRS Foundation — adoption des normes de durabilité ISSB par juridiction: https://www.ifrs.org/ifrs-sustainability-disclosure-standards-around-the-world/
- GSMA — State of the Industry Report on Mobile Money 2026: https://www.gsma.com/sotir/
- BEAC — règles sur les systèmes et services de paiement CEMAC: https://www.beac.int/systemes-paiement/instructions-circulaires-reglements/
- OECD — SME Digitalisation for Competitiveness: 2025 D4SME Survey: https://www.oecd.org/en/publications/sme-digitalisation-for-competitiveness_197e3077-en.html
- World Bank — Scaling Instant Payments in Africa: https://fastpayments.worldbank.org/sites/default/files/2026-03/Scaling%20Instant%20Payments%20in%20Africa_White%20Paper.pdf
