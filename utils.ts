import { AttributeKey } from "./types";

/**
 * Sanitizes input to allow only ASCII alphanumeric characters and hyphens/underscores.
 * This is crucial for valid filenames.
 */
export const sanitizeFilename = (input: string): string => {
  // Allow letters, numbers, spaces (converted to -), underscores, hyphens
  let clean = input.replace(/[^a-zA-Z0-9\s\-_]/g, '');
  // Convert spaces to hyphens
  clean = clean.replace(/\s+/g, '-');
  return clean;
};

interface CodeParts {
  spu: string;
  sku: string;
  fileName: string;
  isValid: boolean;
  missingFields: string[];
}

export const generateCodes = (
  selections: Record<AttributeKey, string>,
  productName: string,
  seq: string = '01'
): CodeParts => {
  const { category, style, detail, material, heelHeight, heelShape, color } = selections;
  
  // Clean name
  const cleanName = sanitizeFilename(productName);

  // Check validity
  const missing: string[] = [];
  if (!category) missing.push('Category');
  if (!style) missing.push('Style');
  if (!detail) missing.push('Detail');
  if (!cleanName) missing.push('Name');
  if (!material) missing.push('Material');
  if (!heelHeight) missing.push('Heel Height');
  if (!heelShape) missing.push('Heel Shape');
  if (!color) missing.push('Color');

  if (missing.length > 0) {
    return { spu: '', sku: '', fileName: '', isValid: false, missingFields: missing };
  }

  // Formula: DQ - Category - Style - Detail - Name
  const spu = `DQ-${category}-${style}-${detail}-${cleanName}`;

  // Formula: SPU - Material - HeelHeight+HeelShape - Color
  // Note: HeelHeight and HeelShape are concatenated without hyphen as per prompt
  const sku = `${spu}-${material}-${heelHeight}${heelShape}-${color}`;

  // Formula: SKU - Seq
  // Note: Prompt asks for filename: DQ-Cat-Style-Detail-Name-Mat-HHHS-Col-Seq
  // This is effectively SKU + "-" + Seq
  const fileName = `${sku}-${seq}.jpg`;

  return {
    spu,
    sku,
    fileName,
    isValid: true,
    missingFields: []
  };
};
