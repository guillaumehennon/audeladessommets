import type { Post } from "content-collections";

export type PostPreview = Pick<
  Post,
  | "slug"
  | "title"
  | "summary"
  | "image"
  | "categories"
  | "date"
  | "readingTime"
  | "featured"
>;
