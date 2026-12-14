import { useState } from "react";
import { equipmentGroups } from "@/lib/equipment";
import type { EquipmentItem } from "@/lib/equipment";
import ResponsiveImage from "@/components/ResponsiveImage";

/* ========================================
   AU-DELÀ DES SOMMETS
   Equipment List — Emporter l'essentiel
   ======================================== */

function EquipmentCard({
  item,
  loadImage,
}: {
  item: EquipmentItem;
  loadImage: boolean;
}) {
  // Destination prioritaire
  const productUrl = item.affiliateUrl || item.manufacturerUrl;
  const isAffiliate = Boolean(item.affiliateUrl);

  const productLabel =
    [item.brand, item.model].filter(Boolean).join(" ") || item.name;

  const isSponsored = isAffiliate || item.sponsored === true;

  const linkRel = isSponsored
    ? "sponsored noopener noreferrer"
    : "noopener noreferrer";

  // Photographie responsive
  const productImage = item.image ? (
    <ResponsiveImage
      src={item.image.src}
      alt={item.image.alt}
      width={item.image.width}
      height={item.image.height}
      maxWidth={Math.min(640, item.image.width)}
      quality={85}
      sizes="(max-width: 380px) 180px, (max-width: 640px) 100px, 130px"
      loading="lazy"
      decoding="async"
    />
  ) : null;

  return (
    <li
      className={`equipment-item${item.image ? " equipment-item--illustrated" : ""}`}
    >
      {/* Photographie du matériel */}

      {item.image && loadImage && (
        <div className="equipment-image">
          {productUrl ? (
            <a
              className="equipment-image-link"
              href={productUrl}
              target="_blank"
              rel={linkRel}
              aria-label={`Découvrir ${[item.name, item.brand, item.model].filter(Boolean).join(" ")}${isAffiliate ? " (lien affilié)" : ""} — nouvel onglet`}
            >
              {productImage}
            </a>
          ) : (
            productImage
          )}
        </div>
      )}

      {/* Informations du matériel */}

      <div className="equipment-copy">
        {item.family && <span className="equipment-family">{item.family}</span>}

        <strong className="equipment-name">{item.name}</strong>

        {(item.brand || item.model) && (
          <span className="equipment-model">
            {[item.brand, item.model].filter(Boolean).join(" — ")}
          </span>
        )}

        {item.description && (
          <span className="equipment-description">{item.description}</span>
        )}

        {item.weight !== undefined && (
          <span className="equipment-weight">Poids : {item.weight} g</span>
        )}

        {item.experience && (
          <span className="equipment-experience">{item.experience}</span>
        )}

        {item.partnership && (
          <span className="equipment-partnership">{item.partnership}</span>
        )}

        {/* Lien unique vers le matériel */}

        {productUrl && (
          <div className="equipment-links">
            <a
              className="equipment-product-link"
              href={productUrl}
              target="_blank"
              rel={linkRel}
              aria-label={`Découvrir le matériel : ${[item.name, item.brand, item.model].filter(Boolean).join(" ")}${isAffiliate ? " (lien affilié)" : ""} — nouvel onglet`}
            >
              Découvrir : {productLabel}{isAffiliate ? " (lien affilié)" : ""} ↗
            </a>
          </div>
        )}
      </div>
    </li>
  );
}

/* ========================================
   EQUIPMENT GROUPS
   ======================================== */

export default function EquipmentList() {
  const [opened, setOpened] = useState<Record<string, boolean>>({});

  return (
    <div className="gear-list">
      {equipmentGroups.map((group, index) => (
        <details
          key={group.id}
          onToggle={(event) => {
            const isOpen = event.currentTarget.open;

            setOpened((previous) => ({
              ...previous,
              [group.id]: isOpen,
            }));
          }}
        >
          <summary>
            <span className="micro">{String(index + 1).padStart(2, "0")}</span>

            <span>{group.title}</span>

            <svg
              className="icon"
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M12 5v14M5 12h14" />
            </svg>
          </summary>

          <ul className="equipment-items">
            {group.items.map((item) => (
              <EquipmentCard
                key={item.id}
                item={item}
                loadImage={Boolean(opened[group.id])}
              />
            ))}
          </ul>
        </details>
      ))}

      <p className="equipment-disclosure">
        Certains liens peuvent être affiliés et me permettre de percevoir
        une commission. Les collaborations commerciales sont clairement
        identifiées sur les équipements concernés.
      </p>
    </div>
  );
}
