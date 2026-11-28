import type { Lang } from "../i18n/context";
import { meData } from "./me";
import { meDataEn } from "./me.en";

export type Me = typeof meData;

export const getMeData = (lang: Lang): Me =>
  lang === "en" ? meDataEn : meData;
