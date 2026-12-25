/** ?design=new shows the redesigned guide. Links keep working when the trial is over, since the parameter is then ignored */
export const guideDesignParam = 'design';
const newGuideDesign = 'new';

export const isNewGuideDesign = (searchParams: URLSearchParams) =>
  searchParams.get(guideDesignParam) === newGuideDesign;
