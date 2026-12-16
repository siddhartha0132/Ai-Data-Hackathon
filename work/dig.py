import pandas as pd, sys
from sklearn.tree import DecisionTreeClassifier, export_text
df = pd.read_csv(sys.argv[1]); df.columns=df.columns.str.strip()
for c in ['education','self_employed','loan_status']: df[c]=df[c].str.strip()
df['lti']=df.loan_amount/df.income_annum
df['total_assets']=df[['residential_assets_value','commercial_assets_value','luxury_assets_value','bank_asset_value']].clip(lower=0).sum(axis=1)
df['cov']=df.total_assets/df.loan_amount
lo=df[df.cibil_score<550]
print(lo.groupby('loan_status')[['loan_term','lti','cov','income_annum','loan_amount','no_of_dependents']].mean().round(2))
print(pd.crosstab(lo.loan_term,lo.loan_status))
X=df.drop(columns=['loan_id','loan_status','education','self_employed']); y=df.loan_status
for d in (2,3,4):
  t=DecisionTreeClassifier(max_depth=d,random_state=0).fit(X,y); print(d,round(t.score(X,y),4))
t=DecisionTreeClassifier(max_depth=3,random_state=0).fit(X,y); print(export_text(t,feature_names=list(X.columns)))
