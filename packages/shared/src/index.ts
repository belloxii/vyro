export type Id = string;

export type MediaKind = "IMAGE" | "VIDEO";
export type MediaStatus = "UPLOADING" | "PROCESSING" | "READY" | "REJECTED" | "FAILED";
export type PostVisibility = "PUBLIC" | "FOLLOWERS" | "PRIVATE";

export interface UserSummary {
  id: Id;
  username: string;
  displayName: string;
  avatarUrl: string | null;
}

export interface MediaAssetSummary {
  id: Id;
  ownerId: Id;
  kind: MediaKind;
  status: MediaStatus;
  width: number | null;
  height: number | null;
  durationMs: number | null;
}

export interface PostSummary {
  id: Id;
  creator: UserSummary;
  caption: string;
  visibility: PostVisibility;
  media: MediaAssetSummary[];
  createdAt: string;
}

export interface ApiError {
  code: string;
  message: string;
  requestId?: string;
}
