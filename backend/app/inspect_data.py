import pandas as pd
try:
    df = pd.read_csv('c:/Users/prade/OneDrive/Desktop/data anal/lendsight-insights/backend/data/Loan_default.csv', nrows=5)
    with open('data_info.txt', 'w') as f:
        f.write(str(df.columns.tolist()) + "\n")
        f.write(str(df.dtypes) + "\n")
        f.write(str(df.head().to_string()))
except Exception as e:
    with open('data_info.txt', 'w') as f:
        f.write(str(e))
