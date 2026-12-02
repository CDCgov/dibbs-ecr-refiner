# OID Catalog Builder

> [!NOTE]
> The markdown version of the eICR 3.1.1 IG was converted using `marker` to convert the PDF files to markdown.

In trying to keep many OIDs in place for entry matching rules in the eCR Refiner we ran into issues with small typos and other copy + paste issues. To get around this issue, we've put this script together to parse a markdown version of the eICR IG to pull out the human readable names in corresponding OID. The goal is that in authoring the rules in `entry_matching_rules.py` we can use the human readable name in the rule itself rather than an abstract OID that we can't check unless we have the IG open. This should hopefully prevent both typos at the OID level and also whether or not we're targeting the right thing with the correct human name.

## To generate the markdown from pdf

Since the HL7 license prevents us from hosting the IG text in the repository, we store artifacts locally into the gitignored `./sources` directory and run all the generation code against it. To process a new version of the IG:

1. Get a free HL7 licence and download the latest CDA Vol 2 PDF from HL7's standards
   page (product brief 436). As of 12/2/2026, the latest IG PDF is the `CDAR2_IG_PHCASERPT_R2_STU3.1.1_Vol2_2022JUL_2024OCT.pdf` with a sha256 of 4c39f89c9db1a5d43d4a6092a9d06f3f18b284ce0720c5b768ede1f38cbbe282.
2. Check the PDF against the sha256 recorded in the README. If different, place it in the `./sources` directory
3. Convert it into markdown using

```sh
uvx --python 3.14 --from 'marker-pdf==1.10.2' marker_single sources/<ig>.pdf --output_dir=sources/
```

After processing, run the provided script to generate a new cut of the OID catalogue.

```python
python generate_template_oids.py \
  --ig-md <ig>.md \
  --out sources/template_oids.py

# format the generated files
ruff format sources/template_oids.py
ruff check --fix sources/template_oids.py
```

There may be a `ruff` issue that you can quickly fix if present but otherwise don't edit this doc by hand.
