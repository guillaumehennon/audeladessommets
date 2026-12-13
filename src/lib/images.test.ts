import { describe, expect, it } from "vitest";
import { getImageMimeType } from "./images";

describe("getImageMimeType", () => {
  it.each([
    ["/img/photo.webp", "image/webp"],
    ["/img/photo.jpg", "image/jpeg"],
    ["/img/photo.jpeg", "image/jpeg"],
    ["/img/photo.png", "image/png"],
    ["/img/photo.avif", "image/avif"],
    ["/img/photo.gif", "image/gif"],
    ["/img/photo.JPG", "image/jpeg"],
    ["/img/photo.WEBP", "image/webp"],
  ])("identifie le type MIME de %s", (src, expected) => {
    expect(getImageMimeType(src)).toBe(expected);
  });

  it.each([
    "https://example.com/photo.webp",
    "//example.com/photo.jpg",
    "/img/photo.bmp",
    "/img/photo.svg",
    "/img/photo",
    "img/photo.webp",
    "",
  ])("ne déclare aucun type MIME pour %s", (src) => {
    expect(getImageMimeType(src)).toBeUndefined();
  });
});
