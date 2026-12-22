
import React, { useEffect, useState } from 'react';
import {
  Box,
  Grid,
  Typography,
  Button,
  Checkbox,
  TextField,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  Paper
} from '@mui/material';

import { trackPromise } from 'react-promise-tracker';
import Alert from 'components/controls/Alert';

// Use your existing project API service conventions.
import {
  getTransactionLimit,
  saveTransactionLimitTmp
} from 'service/TransactionLimitService';

interface TransactionSetup {
  [key: string]: any;
  functionCode: string;
  functionCodeLimitEnable: boolean;
  perDayLimitEnable: boolean;
  perDayLimit: number | string;
  perTransLimitEnable: boolean;
  perTransLimit: number | string;
  sfaAuthEnable: boolean;
  sfaAuthLimit: number | string;
  regDateLimitEnable: boolean;
  regDateLimit: number | string;
  regDateCheckHours: number | string;
  allowedCurrency: string;
}

interface TransactionLimitPayload {
  message?: string;
  transactionLimitEnable: boolean;
  transactionSetupDtoList: TransactionSetup[];
  [key: string]: any;
}

const TransactionLimitSetup = () => {

  const [formData, setFormData] =
    useState<TransactionLimitPayload | null>(null);

  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState({
    severity: '',
    title: '',
    message: '',
    show: false
  });

  // GET API on page load
  useEffect(() => {
    getTransactionLimitDetails();
  }, []);

  const getTransactionLimitDetails = () => {
    setLoading(true);

    trackPromise(
      getTransactionLimit()
        .then((response: any) => {

          if (response) {
            setFormData(response);
          } else {
            setAlert({
              severity: 'error',
              title: 'Transaction Limit Setup Failed',
              message: 'Unable to retrieve transaction limit details.',
              show: true
            });
          }
        })
        .catch((error: any) => {
          setAlert({
            severity: 'error',
            title: 'Get Transaction Limit Failed',
            message:
              error?.message ||
              'Unable to retrieve transaction limit details.',
            show: true
          });
        })
        .finally(() => {
          setLoading(false);
        })
    );
  };

  // Update individual field in the selected row
  const handleFieldChange = (
    index: number,
    field: string,
    value: any
  ) => {

    setFormData((previous: any) => {

      if (!previous) return previous;

      const updatedList = [
        ...previous.transactionSetupDtoList
      ];

      updatedList[index] = {
        ...updatedList[index],
        [field]: value
      };

      return {
        ...previous,
        transactionSetupDtoList: updatedList
      };
    });
  };

  // POST API
  const handleUpdate = () => {

    if (!formData || !formData.transactionLimitEnable) {
      return;
    }

    setLoading(true);

    // Send same payload structure with modified fields
    const requestPayload = {
      ...formData,
      transactionSetupDtoList:
        formData.transactionSetupDtoList.map(row => ({
          ...row
        }))
    };

    trackPromise(
      saveTransactionLimitTmp(requestPayload)
        .then((response: any) => {

          if (response) {
            setAlert({
              severity: 'success',
              title: 'Success',
              message:
                response?.message ||
                'Transaction limit details updated successfully.',
              show: true
            });

            // Update only if API returns the updated payload
            if (response.transactionSetupDtoList) {
              setFormData(response);
            }
          } else {
            setAlert({
              severity: 'error',
              title: 'Update Failed',
              message: 'Transaction limit update failed.',
              show: true
            });
          }
        })
        .catch((error: any) => {
          setAlert({
            severity: 'error',
            title: 'Update Failed',
            message:
              error?.message ||
              'Unable to update transaction limit details.',
            show: true
          });
        })
        .finally(() => {
          setLoading(false);
        })
    );
  };

  const alertClose = () => {
    setAlert(previous => ({
      ...previous,
      show: false
    }));
  };

  const isEditable =
    formData?.transactionLimitEnable === true;

  const renderCheckbox = (
    index: number,
    field: string,
    value: boolean
  ) => (
    <Checkbox
      checked={Boolean(value)}
      disabled={!isEditable || loading}
      onChange={(event) =>
        handleFieldChange(
          index,
          field,
          event.target.checked
        )
      }
      size="small"
    />
  );

  const renderTextField = (
    index: number,
    field: string,
    value: any,
    isNumeric = true
  ) => (
    <TextField
      size="small"
      fullWidth
      value={value ?? ''}
      disabled={!isEditable || loading}
      onChange={(event) =>
        handleFieldChange(
          index,
          field,
          isNumeric
            ? event.target.value
            : event.target.value
        )
      }
      inputProps={{
        style: {
          minWidth: 75,
          padding: '6px'
        }
      }}
    />
  );

  if (loading && !formData) {
    return (
      <Box p={3}>
        <Typography>Loading Transaction Limit Details...</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ width: '100%', p: 2 }}>

      <Grid container spacing={2}>

        <Grid item xs={12}>
          <Typography
            variant="h6"
            sx={{
              color: '#263b85',
              fontWeight: 'bold'
            }}
          >
            Transaction Limit Setup
          </Typography>
        </Grid>

        {alert.show && (
          <Grid item xs={12}>
            <Alert
              alertInfo={alert}
              onClose={alertClose}
            />
          </Grid>
        )}

        {formData && (
          <Grid item xs={12}>

            <Paper
              elevation={0}
              sx={{ width: '100%', overflowX: 'auto' }}
            >

              <Table
                size="small"
                sx={{
                  minWidth: 1450,
                  tableLayout: 'auto',
                  '& th': {
                    fontWeight: 'bold',
                    textAlign: 'center',
                    whiteSpace: 'normal',
                    backgroundColor: '#f1eeee',
                    padding: '10px 6px'
                  },
                  '& td': {
                    textAlign: 'center',
                    padding: '5px 6px'
                  }
                }}
              >

                <TableHead>
                  <TableRow>

                    <TableCell>Function Code</TableCell>

                    <TableCell>
                      Function Code<br />
                      Limit Enabled
                    </TableCell>

                    <TableCell>
                      PerDay Limit<br />
                      Enabled
                    </TableCell>

                    <TableCell>PerDay Limit</TableCell>

                    <TableCell>
                      PerTrans Limit<br />
                      Enabled
                    </TableCell>

                    <TableCell>PerTrans Limit</TableCell>

                    <TableCell>
                      SFA Limit<br />
                      Enabled
                    </TableCell>

                    <TableCell>SFA Limit</TableCell>

                    <TableCell>
                      RegDate Limit<br />
                      Enabled
                    </TableCell>

                    <TableCell>RegDate Limit</TableCell>

                    <TableCell>
                      RegDate Check Hours
                    </TableCell>

                    <TableCell>
                      Allowed Currencies
                    </TableCell>

                  </TableRow>
                </TableHead>

                <TableBody>

                  {formData.transactionSetupDtoList.map(
                    (row, index) => (

                      <TableRow key={row.functionCode}>

                        <TableCell>
                          {row.functionCode}
                        </TableCell>

                        <TableCell>
                          {renderCheckbox(
                            index,
                            'functionCodeLimitEnable',
                            row.functionCodeLimitEnable
                          )}
                        </TableCell>

                        <TableCell>
                          {renderCheckbox(
                            index,
                            'perDayLimitEnable',
                            row.perDayLimitEnable
                          )}
                        </TableCell>

                        <TableCell>
                          {renderTextField(
                            index,
                            'perDayLimit',
                            row.perDayLimit
                          )}
                        </TableCell>

                        <TableCell>
                          {renderCheckbox(
                            index,
                            'perTransLimitEnable',
                            row.perTransLimitEnable
                          )}
                        </TableCell>

                        <TableCell>
                          {renderTextField(
                            index,
                            'perTransLimit',
                            row.perTransLimit
                          )}
                        </TableCell>

                        <TableCell>
                          {renderCheckbox(
                            index,
                            'sfaAuthEnable',
                            row.sfaAuthEnable
                          )}
                        </TableCell>

                        <TableCell>
                          {renderTextField(
                            index,
                            'sfaAuthLimit',
                            row.sfaAuthLimit
                          )}
                        </TableCell>

                        <TableCell>
                          {renderCheckbox(
                            index,
                            'regDateLimitEnable',
                            row.regDateLimitEnable
                          )}
                        </TableCell>

                        <TableCell>
                          {renderTextField(
                            index,
                            'regDateLimit',
                            row.regDateLimit
                          )}
                        </TableCell>

                        <TableCell>
                          {renderTextField(
                            index,
                            'regDateCheckHours',
                            row.regDateCheckHours
                          )}
                        </TableCell>

                        <TableCell>
                          {renderTextField(
                            index,
                            'allowedCurrency',
                            row.allowedCurrency,
                            false
                          )}
                        </TableCell>

                      </TableRow>
                    )
                  )}

                </TableBody>

              </Table>

            </Paper>

          </Grid>
        )}

        <Grid item xs={12}>

          <Box
            display="flex"
            justifyContent="center"
            gap={1}
            mt={3}
          >

            {isEditable && (
              <Button
                variant="contained"
                color="primary"
                disabled={loading}
                onClick={handleUpdate}
                sx={{ minWidth: 150 }}
              >
                Update
              </Button>
            )}

            <Button
              variant="outlined"
              onClick={() => window.history.back()}
              disabled={loading}
              sx={{ minWidth: 150 }}
            >
              Back
            </Button>

          </Box>

        </Grid>

      </Grid>

    </Box>
  );
};

export default TransactionLimitSetup;
